package com.kora.app.model

enum class Language {
    AR,
    EN
}

enum class ThemeMode {
    LIGHT,
    DARK
}

enum class BroadcastRegion(val code: String) {
    MENA("MENA"),
    UK("UK"),
    EUROPE("EUROPE"),
    US("US")
}

enum class LeagueId(
    val id: String,
    val apiCode: String,
    val isContinental: Boolean = false
) {
    EPL("epl", "PL"),
    LALIGA("laliga", "PD"),
    SERIEA("seriea", "SA"),
    BUNDESLIGA("bundesliga", "BL1"),
    LIGUE1("ligue1", "FL1"),
    UCL("ucl", "CL", true),
    UEL("uel", "EL", true);

    companion object {
        fun fromApiCode(code: String?): LeagueId? =
            entries.firstOrNull { it.apiCode.equals(code, ignoreCase = true) }
    }
}

enum class DateTab(val dayOffset: Int) {
    YESTERDAY(-1),
    TODAY(0),
    TOMORROW(1)
}

enum class MatchStatus {
    LIVE,
    HT,
    FINISHED,
    UPCOMING
}

enum class EventType {
    GOAL,
    PENALTY,
    OWN_GOAL,
    YELLOW_CARD,
    RED_CARD,
    SUBSTITUTION
}

enum class NavDestination {
    MATCHES,
    LIVE,
    STANDINGS,
    STATS,
    WATCH,
    SETTINGS
}

data class League(
    val id: LeagueId,
    val code: String,
    val nameAr: String,
    val nameEn: String,
    val countryAr: String,
    val countryEn: String,
    val season: String,
    val matchdayLabelAr: String,
    val matchdayLabelEn: String,
    val isContinental: Boolean
)

data class Team(
    val id: String,
    val code: String,
    val nameAr: String,
    val nameEn: String,
    val shortAr: String,
    val shortEn: String,
    val leagueId: LeagueId,
    val stadiumAr: String,
    val stadiumEn: String,
    val coachAr: String,
    val coachEn: String
)

data class MatchEvent(
    val id: String,
    val minute: Int,
    val addedTime: Int? = null,
    val teamSide: String, // "home" or "away"
    val type: EventType,
    val playerAr: String,
    val playerEn: String,
    val assistAr: String? = null,
    val assistEn: String? = null
)

data class MatchStats(
    val homePossession: Int,
    val awayPossession: Int,
    val homeShots: Int,
    val awayShots: Int,
    val homeShotsOnTarget: Int,
    val awayShotsOnTarget: Int,
    val homeXg: Double,
    val awayXg: Double,
    val homeCorners: Int,
    val awayCorners: Int,
    val homeFouls: Int,
    val awayFouls: Int,
    val homePasses: Int,
    val awayPasses: Int
)

data class MatchLineups(
    val homeFormation: String,
    val awayFormation: String,
    val homeStarting: List<String>,
    val awayStarting: List<String>
)

data class MatchBroadcaster(
    val id: String,
    val name: String,
    val channelLabel: String,
    val region: BroadcastRegion,
    val commentaryAr: String,
    val commentaryEn: String,
    val quality: String,
    val officialUrl: String
)

data class Match(
    val id: String,
    val leagueId: LeagueId,
    val homeTeamId: String,
    val awayTeamId: String,
    val dateTab: DateTab,
    val dateIso: String,
    val kickoffTime: String,
    val status: MatchStatus,
    val minute: Int? = null,
    val homeScore: Int? = null,
    val awayScore: Int? = null,
    val halfTimeHome: Int? = null,
    val halfTimeAway: Int? = null,
    val venueAr: String,
    val venueEn: String,
    val roundAr: String,
    val roundEn: String,
    val broadcasters: List<MatchBroadcaster>,
    val events: List<MatchEvent> = emptyList(),
    val stats: MatchStats? = null,
    val lineups: MatchLineups? = null,
    val isFeatured: Boolean = false,
    val isDemo: Boolean = true
)

data class StandingRow(
    val position: Int,
    val teamId: String,
    val played: Int,
    val won: Int,
    val drawn: Int,
    val lost: Int,
    val goalsFor: Int,
    val goalsAgainst: Int,
    val points: Int,
    val form: List<Char>, // 'W', 'D', 'L'
    val zone: String? = null // "ucl", "uel", "uecl", "rel"
)

data class ScorerRow(
    val rank: Int,
    val playerAr: String,
    val playerEn: String,
    val teamId: String,
    val matches: Int,
    val goals: Int,
    val assists: Int,
    val xg: Double,
    val shotsOnTarget: Int,
    val minutesPlayed: Int
)

data class LicensedChannel(
    val id: String,
    val network: String,
    val channelNameAr: String,
    val channelNameEn: String,
    val region: BroadcastRegion,
    val leagues: List<LeagueId>,
    val quality: String,
    val commentaryAr: String,
    val commentaryEn: String,
    val officialUrl: String,
    val licenseTypeAr: String,
    val licenseTypeEn: String,
    val currentProgramAr: String,
    val currentProgramEn: String
)

enum class ApiKeyTestError {
    NONE,
    INVALID_FORMAT,
    INVALID_KEY,
    RATE_LIMITED,
    UPSTREAM_ERROR
}

data class ApiConnectionState(
    val connected: Boolean = false,
    val isTesting: Boolean = false,
    val error: ApiKeyTestError = ApiKeyTestError.NONE,
    val keySavedSuccess: Boolean = false,
    val disconnectedNotice: Boolean = false
)
