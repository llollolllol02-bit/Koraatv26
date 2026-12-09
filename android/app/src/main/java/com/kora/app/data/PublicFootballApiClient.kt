package com.kora.app.data

import com.kora.app.model.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter

/**
 * Public ESPN scoreboard feed. It does not require a user API key.
 * Coverage is limited to the competitions exposed by ESPN's public scoreboard.
 */
class PublicFootballApiClient {
    companion object {
        private const val BASE_URL = "https://site.api.espn.com/apis/site/v2/sports/soccer"
        private const val TIMEOUT_MS = 12000
        private val ZONE = ZoneId.of("Asia/Baghdad")
        private val FEEDS = mapOf(
            LeagueId.EPL to "eng.1",
            LeagueId.LALIGA to "esp.1",
            LeagueId.SERIEA to "ita.1",
            LeagueId.BUNDESLIGA to "ger.1",
            LeagueId.LIGUE1 to "fra.1",
            LeagueId.UCL to "uefa.champions",
            LeagueId.UEL to "uefa.europa"
        )
    }

    suspend fun fetchMatches(dateTab: DateTab): LiveMatchesPayload? = withContext(Dispatchers.IO) {
        val targetDate = LocalDate.now(ZONE).plusDays(dateTab.dayOffset.toLong())
        // Query a UTC-safe window, then filter to the requested Baghdad calendar day.
        val dateParam = "${targetDate.minusDays(1).format(DateTimeFormatter.BASIC_ISO_DATE)}-${targetDate.plusDays(1).format(DateTimeFormatter.BASIC_ISO_DATE)}"
        val results = coroutineScope {
            FEEDS.entries.map { (league, slug) ->
                async(Dispatchers.IO) { league to fetchLeague(slug, league, targetDate, dateParam) }
            }.awaitAll()
        }
        val matches = results.flatMap { it.second.first }
        val teams = results.flatMap { it.second.second.entries }.associate { it.toPair() }
        if (matches.isEmpty()) return@withContext null
        val priority = mapOf(MatchStatus.LIVE to 0, MatchStatus.HT to 1, MatchStatus.UPCOMING to 2, MatchStatus.FINISHED to 3)
        LiveMatchesPayload(
            matches.sortedWith(compareBy({ priority[it.status] ?: 9 }, { it.kickoffTime })),
            teams
        )
    }

    private fun fetchLeague(
        slug: String,
        leagueId: LeagueId,
        targetDate: LocalDate,
        dateParam: String
    ): Pair<List<Match>, Map<String, Team>> {
        val connection = (URL("$BASE_URL/$slug/scoreboard?dates=$dateParam").openConnection() as HttpURLConnection)
        return try {
            connection.requestMethod = "GET"
            connection.connectTimeout = TIMEOUT_MS
            connection.readTimeout = TIMEOUT_MS
            connection.setRequestProperty("Accept", "application/json")
            connection.setRequestProperty("User-Agent", "KORA-Android/1.0")
            if (connection.responseCode !in 200..299) return emptyList<Match>() to emptyMap()
            val json = JSONObject(connection.inputStream.bufferedReader().use { it.readText() })
            val events = json.optJSONArray("events") ?: return emptyList<Match>() to emptyMap()
            val teams = mutableMapOf<String, Team>()
            val matches = mutableListOf<Match>()
            for (i in 0 until events.length()) {
                val event = events.optJSONObject(i) ?: continue
                val dateRaw = event.optString("date")
                val kickoff = runCatching { Instant.parse(dateRaw).atZone(ZONE) }.getOrNull() ?: continue
                if (kickoff.toLocalDate() != targetDate) continue
                val competition = event.optJSONArray("competitions")?.optJSONObject(0) ?: continue
                val competitors = competition.optJSONArray("competitors") ?: continue
                if (competitors.length() < 2) continue
                var home: Team? = null
                var away: Team? = null
                var homeScore: Int? = null
                var awayScore: Int? = null
                for (j in 0 until competitors.length()) {
                    val competitor = competitors.optJSONObject(j) ?: continue
                    val teamObj = competitor.optJSONObject("team") ?: continue
                    val espnId = teamObj.optString("id")
                    val name = teamObj.optString("displayName").ifBlank { teamObj.optString("name") }
                    if (espnId.isBlank() || name.isBlank()) continue
                    val short = teamObj.optString("shortDisplayName").ifBlank { name }
                    val abbreviation = teamObj.optString("abbreviation").ifBlank { short.take(3) }
                    val id = "espn-${leagueId.id}-$espnId"
                    val team = Team(
                        id = id,
                        code = abbreviation.take(3).uppercase(),
                        nameAr = short,
                        nameEn = name,
                        shortAr = short,
                        shortEn = short,
                        leagueId = leagueId,
                        stadiumAr = "ملعب النادي",
                        stadiumEn = "Club Stadium",
                        coachAr = "-",
                        coachEn = "-"
                    )
                    teams[id] = team
                    val score = competitor.optString("score").toIntOrNull()
                    if (competitor.optString("homeAway") == "home") { home = team; homeScore = score }
                    else { away = team; awayScore = score }
                }
                val homeTeam = home ?: continue
                val awayTeam = away ?: continue
                // ESPN status may be attached to the event or its competition.
                val statusContainer = event.optJSONObject("status") ?: competition.optJSONObject("status")
                val statusObj = statusContainer?.optJSONObject("type")
                val state = statusObj?.optString("state").orEmpty()
                val detail = statusObj?.optString("detail").orEmpty()
                val status = when {
                    state == "post" -> MatchStatus.FINISHED
                    state == "in" && (detail.contains("half", true) || statusContainer?.optInt("period") == 2 &&
                        statusContainer?.optString("displayClock") == "0:00") -> MatchStatus.HT
                    state == "in" -> MatchStatus.LIVE
                    else -> MatchStatus.UPCOMING
                }
                val statusData = statusContainer
                val clock = statusData?.optString("displayClock").orEmpty()
                val minute = if (status == MatchStatus.LIVE || status == MatchStatus.HT) {
                    Regex("^(\\d+)").find(clock)?.groupValues?.getOrNull(1)?.toIntOrNull()
                } else null
                val venue = competition.optJSONObject("venue")?.optString("fullName")
                    ?.takeIf { !it.isNullOrBlank() } ?: "Official Stadium"
                matches.add(
                    Match(
                        id = "espn-${leagueId.id}-${event.optString("id")}",
                        leagueId = leagueId,
                        homeTeamId = homeTeam.id,
                        awayTeamId = awayTeam.id,
                        dateTab = DateTab.entries.firstOrNull { it.dayOffset == java.time.temporal.ChronoUnit.DAYS.between(LocalDate.now(ZONE), targetDate).toInt() } ?: DateTab.TODAY,
                        dateIso = targetDate.toString(),
                        kickoffTime = kickoff.format(DateTimeFormatter.ofPattern("HH:mm")),
                        status = status,
                        minute = minute,
                        homeScore = homeScore,
                        awayScore = awayScore,
                        venueAr = venue,
                        venueEn = venue,
                        roundAr = event.optString("name").ifBlank { "مباراة رسمية" },
                        roundEn = event.optString("name").ifBlank { "Official Match" },
                        broadcasters = DemoFootballRepository.buildBroadcastersForLeague(leagueId, i),
                        isFeatured = i == 0,
                        isDemo = false
                    )
                )
            }
            matches to teams
        } catch (_: Exception) {
            emptyList<Match>() to emptyMap()
        } finally {
            connection.disconnect()
        }
    }
}
