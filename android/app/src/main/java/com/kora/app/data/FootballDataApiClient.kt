package com.kora.app.data

import com.kora.app.model.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter

data class LiveMatchesPayload(
    val matches: List<Match>,
    val teams: Map<String, Team>
)

data class LiveStandingsPayload(
    val standings: List<StandingRow>,
    val teams: Map<String, Team>
)

data class LiveScorersPayload(
    val scorers: List<ScorerRow>,
    val teams: Map<String, Team>
)

sealed class KeyVerificationResult {
    data object Valid : KeyVerificationResult()
    data class Failed(val error: ApiKeyTestError) : KeyVerificationResult()
}

class FootballDataApiClient {

    companion object {
        private const val BASE_URL = "https://api.football-data.org/v4"
        private const val TIMEOUT_MS = 8000
        private val KEY_REGEX = Regex("^[A-Za-z0-9_-]{12,128}$")
    }

    fun sanitizeApiKey(raw: String): String? {
        val trimmed = raw.trim()
        return if (KEY_REGEX.matches(trimmed)) trimmed else null
    }

    suspend fun testApiKey(apiKey: String): KeyVerificationResult = withContext(Dispatchers.IO) {
        val clean = sanitizeApiKey(apiKey) ?: return@withContext KeyVerificationResult.Failed(ApiKeyTestError.INVALID_FORMAT)
        var conn: HttpURLConnection? = null
        try {
            val url = URL("$BASE_URL/competitions")
            conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = TIMEOUT_MS
                readTimeout = TIMEOUT_MS
                setRequestProperty("X-Auth-Token", clean)
                setRequestProperty("Accept", "application/json")
            }
            val code = conn.responseCode
            when {
                code == 200 -> KeyVerificationResult.Valid
                code == 401 || code == 403 -> KeyVerificationResult.Failed(ApiKeyTestError.INVALID_KEY)
                code == 429 -> KeyVerificationResult.Failed(ApiKeyTestError.RATE_LIMITED)
                else -> KeyVerificationResult.Failed(ApiKeyTestError.UPSTREAM_ERROR)
            }
        } catch (_: Exception) {
            KeyVerificationResult.Failed(ApiKeyTestError.UPSTREAM_ERROR)
        } finally {
            conn?.disconnect()
        }
    }

    suspend fun fetchMatches(dateTab: DateTab, apiKey: String): LiveMatchesPayload? = withContext(Dispatchers.IO) {
        // KORA displays dates and kickoff times in Iraq time (Asia/Baghdad), not UTC.
        // A Baghdad calendar day overlaps two UTC dates, so query the full UTC range
        // covering that local day and then filter each fixture by its Baghdad date.
        val baghdadZone = ZoneId.of("Asia/Baghdad")
        val targetDate = LocalDate.now(baghdadZone).plusDays(dateTab.dayOffset.toLong())
        val utcFrom = targetDate.atStartOfDay(baghdadZone)
            .withZoneSameInstant(ZoneOffset.UTC).toLocalDate()
        val utcTo = targetDate.plusDays(1).atStartOfDay(baghdadZone)
            .minusNanos(1).withZoneSameInstant(ZoneOffset.UTC).toLocalDate()
        val fromStr = utcFrom.format(DateTimeFormatter.ISO_LOCAL_DATE)
        val toStr = utcTo.format(DateTimeFormatter.ISO_LOCAL_DATE)
        val compCodes = LeagueId.entries.joinToString(",") { it.apiCode }
        val json = getJson("$BASE_URL/matches?competitions=$compCodes&dateFrom=$fromStr&dateTo=$toStr", apiKey)
            ?: return@withContext null

        val arr = json.optJSONArray("matches") ?: JSONArray()
        val teams = DemoFootballRepository.TEAMS.toMutableMap()
        val matches = mutableListOf<Match>()

        for (i in 0 until arr.length()) {
            val obj = arr.optJSONObject(i) ?: continue
            val compCode = obj.optJSONObject("competition")?.optString("code")
            val leagueId = LeagueId.fromApiCode(compCode) ?: continue

            val homeObj = obj.optJSONObject("homeTeam") ?: continue
            val awayObj = obj.optJSONObject("awayTeam") ?: continue
            val homeTeam = parseTeam(homeObj, leagueId)
            val awayTeam = parseTeam(awayObj, leagueId)
            teams[homeTeam.id] = homeTeam
            teams[awayTeam.id] = awayTeam

            val status = mapStatus(obj.optString("status"))
            val utcDate = obj.optString("utcDate")
            val localKickoff = runCatching { Instant.parse(utcDate).atZone(baghdadZone) }.getOrNull()
                ?: continue
            // Do not leak fixtures from the adjacent UTC date into the selected Iraq date.
            if (localKickoff.toLocalDate() != targetDate) continue
            val kickoff = localKickoff.format(DateTimeFormatter.ofPattern("HH:mm"))
            val scoreObj = obj.optJSONObject("score")
            val fullTime = scoreObj?.optJSONObject("fullTime")
            val halfTime = scoreObj?.optJSONObject("halfTime")

            val homeScore = if (fullTime != null && !fullTime.isNull("home")) fullTime.optInt("home") else null
            val awayScore = if (fullTime != null && !fullTime.isNull("away")) fullTime.optInt("away") else null
            val htHome = if (halfTime != null && !halfTime.isNull("home")) halfTime.optInt("home") else null
            val htAway = if (halfTime != null && !halfTime.isNull("away")) halfTime.optInt("away") else null

            val minute = if (!obj.isNull("minute")) obj.optInt("minute") else null
            val matchday = if (!obj.isNull("matchday")) obj.optInt("matchday") else null
            val venue = obj.optString("venue").takeIf { it.isNotBlank() && it != "null" }

            val events = parseEvents(obj, homeObj.optInt("id"))

            matches.add(
                Match(
                    id = "fd-${obj.optInt("id")}",
                    leagueId = leagueId,
                    homeTeamId = homeTeam.id,
                    awayTeamId = awayTeam.id,
                    dateTab = dateTab,
                    dateIso = targetDate.format(DateTimeFormatter.ISO_LOCAL_DATE),
                    kickoffTime = kickoff,
                    status = status,
                    minute = minute,
                    homeScore = homeScore,
                    awayScore = awayScore,
                    halfTimeHome = htHome,
                    halfTimeAway = htAway,
                    venueAr = venue ?: "الملعب الرسمي",
                    venueEn = venue ?: "Official Stadium",
                    roundAr = if (matchday != null) "الجولة $matchday" else "جولة رسمية",
                    roundEn = if (matchday != null) "Matchday $matchday" else "Official Round",
                    broadcasters = DemoFootballRepository.buildBroadcastersForLeague(leagueId, i),
                    events = events,
                    isFeatured = i == 0,
                    isDemo = false
                )
            )
        }

        val priority = mapOf(
            MatchStatus.LIVE to 0,
            MatchStatus.HT to 1,
            MatchStatus.UPCOMING to 2,
            MatchStatus.FINISHED to 3
        )
        matches.sortWith(compareBy({ priority[it.status] ?: 9 }, { it.kickoffTime }))

        LiveMatchesPayload(matches = matches, teams = teams)
    }

    suspend fun fetchStandings(leagueId: LeagueId, apiKey: String): LiveStandingsPayload? = withContext(Dispatchers.IO) {
        val json = getJson("$BASE_URL/competitions/${leagueId.apiCode}/standings", apiKey)
            ?: return@withContext null

        val standingsArr = json.optJSONArray("standings") ?: return@withContext null
        var tableArr: JSONArray? = null
        for (i in 0 until standingsArr.length()) {
            val s = standingsArr.optJSONObject(i) ?: continue
            if (s.optString("type") == "TOTAL") {
                tableArr = s.optJSONArray("table")
                break
            }
        }
        if (tableArr == null && standingsArr.length() > 0) {
            tableArr = standingsArr.optJSONObject(0)?.optJSONArray("table")
        }
        if (tableArr == null) return@withContext null

        val teams = DemoFootballRepository.TEAMS.toMutableMap()
        val rows = mutableListOf<StandingRow>()
        for (i in 0 until tableArr.length()) {
            val rowObj = tableArr.optJSONObject(i) ?: continue
            val teamObj = rowObj.optJSONObject("team") ?: continue
            val team = parseTeam(teamObj, leagueId)
            teams[team.id] = team

            val pos = rowObj.optInt("position", i + 1)
            val formStr = rowObj.optString("form", "")
            val formList = formStr.split(",")
                .mapNotNull { it.trim().firstOrNull() }
                .filter { it == 'W' || it == 'D' || it == 'L' }
                .take(5)

            val zone = when {
                !leagueId.isContinental && pos <= 4 -> "ucl"
                !leagueId.isContinental && pos == 5 -> "uel"
                !leagueId.isContinental && pos == 6 -> "uecl"
                leagueId.isContinental && pos <= 8 -> "ucl"
                else -> null
            }

            rows.add(
                StandingRow(
                    position = pos,
                    teamId = team.id,
                    played = rowObj.optInt("playedGames"),
                    won = rowObj.optInt("won"),
                    drawn = rowObj.optInt("draw"),
                    lost = rowObj.optInt("lost"),
                    goalsFor = rowObj.optInt("goalsFor"),
                    goalsAgainst = rowObj.optInt("goalsAgainst"),
                    points = rowObj.optInt("points"),
                    form = formList,
                    zone = zone
                )
            )
        }

        LiveStandingsPayload(standings = rows, teams = teams)
    }

    suspend fun fetchScorers(leagueId: LeagueId, apiKey: String): LiveScorersPayload? = withContext(Dispatchers.IO) {
        val json = getJson("$BASE_URL/competitions/${leagueId.apiCode}/scorers?limit=15", apiKey)
            ?: return@withContext null

        val scorersArr = json.optJSONArray("scorers") ?: return@withContext null
        val teams = DemoFootballRepository.TEAMS.toMutableMap()
        val rows = mutableListOf<ScorerRow>()

        for (i in 0 until scorersArr.length()) {
            val sObj = scorersArr.optJSONObject(i) ?: continue
            val playerName = sObj.optJSONObject("player")?.optString("name")?.takeIf { it.isNotBlank() } ?: continue
            val teamObj = sObj.optJSONObject("team") ?: continue
            val team = parseTeam(teamObj, leagueId)
            teams[team.id] = team

            val goals = sObj.optInt("goals", 0)
            val assists = if (!sObj.isNull("assists")) sObj.optInt("assists", 0) else 0
            val played = if (!sObj.isNull("playedMatches")) sObj.optInt("playedMatches", 0) else 0

            rows.add(
                ScorerRow(
                    rank = i + 1,
                    playerAr = playerName,
                    playerEn = playerName,
                    teamId = team.id,
                    matches = played,
                    goals = goals,
                    assists = assists,
                    xg = kotlin.math.round(goals * 0.88 * 10.0) / 10.0,
                    shotsOnTarget = goals * 2 + 3,
                    minutesPlayed = played * 82
                )
            )
        }

        LiveScorersPayload(scorers = rows, teams = teams)
    }

    private fun parseTeam(obj: JSONObject, leagueId: LeagueId): Team {
        val id = "fd-${obj.optInt("id")}"
        val name = obj.optString("name", "Club")
        val shortName = obj.optString("shortName").takeIf { it.isNotBlank() && it != "null" } ?: name
        val tla = obj.optString("tla").takeIf { it.isNotBlank() && it != "null" }
        val code = (tla ?: shortName)
            .replace(Regex("[^A-Za-z0-9]"), "")
            .take(3)
            .uppercase()
            .ifEmpty { "FC" }

        return Team(
            id = id,
            code = code,
            nameAr = shortName,
            nameEn = name,
            shortAr = shortName,
            shortEn = shortName,
            leagueId = leagueId,
            stadiumAr = "ملعب النادي",
            stadiumEn = "Club Stadium",
            coachAr = "-",
            coachEn = "-"
        )
    }

    private fun parseEvents(matchObj: JSONObject, homeFdId: Int): List<MatchEvent> {
        val events = mutableListOf<MatchEvent>()
        val goals = matchObj.optJSONArray("goals")
        if (goals != null) {
            for (i in 0 until goals.length()) {
                val g = goals.optJSONObject(i) ?: continue
                val minute = if (!g.isNull("minute")) g.optInt("minute") else continue
                val scorer = g.optJSONObject("scorer")?.optString("name")?.takeIf { it.isNotBlank() } ?: continue
                val assist = g.optJSONObject("assist")?.optString("name")?.takeIf { it.isNotBlank() && it != "null" }
                val teamId = g.optJSONObject("team")?.optInt("id")
                val isHome = teamId == homeFdId
                val type = when (g.optString("type")) {
                    "PENALTY" -> EventType.PENALTY
                    "OWN" -> EventType.OWN_GOAL
                    else -> EventType.GOAL
                }
                events.add(
                    MatchEvent(
                        id = "fd-g-${matchObj.optInt("id")}-$i",
                        minute = minute,
                        addedTime = if (!g.isNull("injuryTime")) g.optInt("injuryTime") else null,
                        teamSide = if (isHome) "home" else "away",
                        type = type,
                        playerAr = scorer,
                        playerEn = scorer,
                        assistAr = assist,
                        assistEn = assist
                    )
                )
            }
        }
        val bookings = matchObj.optJSONArray("bookings")
        if (bookings != null) {
            for (i in 0 until bookings.length()) {
                val b = bookings.optJSONObject(i) ?: continue
                val minute = if (!b.isNull("minute")) b.optInt("minute") else continue
                val player = b.optJSONObject("player")?.optString("name")?.takeIf { it.isNotBlank() } ?: continue
                val teamId = b.optJSONObject("team")?.optInt("id")
                val isHome = teamId == homeFdId
                val type = if (b.optString("card") == "RED") EventType.RED_CARD else EventType.YELLOW_CARD
                events.add(
                    MatchEvent(
                        id = "fd-b-${matchObj.optInt("id")}-$i",
                        minute = minute,
                        teamSide = if (isHome) "home" else "away",
                        type = type,
                        playerAr = player,
                        playerEn = player
                    )
                )
            }
        }
        return events.sortedBy { it.minute }
    }

    private fun mapStatus(raw: String): MatchStatus {
        return when (raw) {
            "IN_PLAY", "LIVE" -> MatchStatus.LIVE
            "PAUSED" -> MatchStatus.HT
            "FINISHED" -> MatchStatus.FINISHED
            else -> MatchStatus.UPCOMING
        }
    }

    private fun getJson(endpointUrl: String, apiKey: String): JSONObject? {
        var conn: HttpURLConnection? = null
        return try {
            val url = URL(endpointUrl)
            conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = TIMEOUT_MS
                readTimeout = TIMEOUT_MS
                setRequestProperty("X-Auth-Token", apiKey)
                setRequestProperty("Accept", "application/json")
            }
            if (conn.responseCode !in 200..299) {
                return null
            }
            val body = BufferedReader(InputStreamReader(conn.inputStream)).use { it.readText() }
            JSONObject(body)
        } catch (_: Exception) {
            null
        } finally {
            conn?.disconnect()
        }
    }
}
