package com.kora.app.viewmodel

import android.app.Application
import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.kora.app.data.DemoFootballRepository
import com.kora.app.data.FootballDataApiClient
import com.kora.app.data.PublicFootballApiClient
import com.kora.app.data.KeyVerificationResult
import com.kora.app.data.SecurePreferencesStore
import com.kora.app.model.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.delay

data class KoraUiState(
    val language: Language = Language.AR,
    val themeMode: ThemeMode = ThemeMode.LIGHT,
    val region: BroadcastRegion = BroadcastRegion.MENA,
    val spoilerFree: Boolean = false,
    val favoriteTeamIds: Set<String> = setOf("rma", "liv"),
    val revealedMatchIds: Set<String> = emptySet(),
    val activeDestination: NavDestination = NavDestination.MATCHES,
    val selectedMatchId: String? = null,
    val selectedDateTab: DateTab = DateTab.TODAY,
    val selectedLeagueFilter: LeagueId? = null, // null = All 7
    val selectedStatusFilter: MatchStatus? = null,
    val favoritesOnly: Boolean = false,
    val searchQuery: String = "",
    val standingsLeague: LeagueId = LeagueId.EPL,
    val statsLeague: LeagueId = LeagueId.EPL,
    val watchRegionFilter: BroadcastRegion? = null, // null = All
    val matches: List<Match> = emptyList(),
    val allTodayMatchesForLive: List<Match> = emptyList(),
    val teams: Map<String, Team> = DemoFootballRepository.TEAMS,
    val standings: List<StandingRow> = DemoFootballRepository.STANDINGS[LeagueId.EPL].orEmpty(),
    val scorers: List<ScorerRow> = DemoFootballRepository.SCORERS[LeagueId.EPL].orEmpty(),
    val isLiveSource: Boolean = false,
    val isLoading: Boolean = false,
    val apiState: ApiConnectionState = ApiConnectionState()
)

class KoraViewModel(application: Application) : AndroidViewModel(application) {

    private val prefs = SecurePreferencesStore(application)
    private val apiClient = FootballDataApiClient()
    private val publicApiClient = PublicFootballApiClient()

    private val _uiState = MutableStateFlow(
        KoraUiState(
            language = prefs.getLanguage(),
            themeMode = prefs.getThemeMode(),
            region = prefs.getRegion(),
            spoilerFree = prefs.isSpoilerFree(),
            favoriteTeamIds = prefs.getFavoriteTeamIds(),
            apiState = ApiConnectionState(connected = prefs.getFootballApiKey() != null)
        )
    )
    val uiState: StateFlow<KoraUiState> = _uiState.asStateFlow()

    init {
        refreshMatches()
        refreshStandingsAndScorers()
        // Keep live scores fresh in the background without requiring a manual refresh.
        viewModelScope.launch {
            while (true) {
                delay(60_000)
                if (!_uiState.value.isLoading) refreshMatches()
            }
        }
    }

    fun navigateTo(dest: NavDestination) {
        _uiState.update { it.copy(activeDestination = dest, selectedMatchId = null) }
    }

    fun openMatchCenter(matchId: String) {
        _uiState.update { it.copy(selectedMatchId = matchId) }
    }

    fun closeMatchCenter() {
        _uiState.update { it.copy(selectedMatchId = null) }
    }

    fun setLanguage(language: Language) {
        prefs.setLanguage(language)
        _uiState.update { it.copy(language = language) }
    }

    fun setThemeMode(themeMode: ThemeMode) {
        prefs.setThemeMode(themeMode)
        _uiState.update { it.copy(themeMode = themeMode) }
    }

    fun setRegion(region: BroadcastRegion) {
        prefs.setRegion(region)
        _uiState.update { it.copy(region = region) }
    }

    fun setSpoilerFree(enabled: Boolean) {
        prefs.setSpoilerFree(enabled)
        _uiState.update { it.copy(spoilerFree = enabled, revealedMatchIds = emptySet()) }
    }

    fun toggleRevealMatchScore(matchId: String) {
        _uiState.update { state ->
            val updated = if (matchId in state.revealedMatchIds) {
                state.revealedMatchIds - matchId
            } else {
                state.revealedMatchIds + matchId
            }
            state.copy(revealedMatchIds = updated)
        }
    }

    fun toggleFavoriteTeam(teamId: String) {
        _uiState.update { state ->
            val updated = if (teamId in state.favoriteTeamIds) {
                state.favoriteTeamIds - teamId
            } else {
                state.favoriteTeamIds + teamId
            }
            prefs.setFavoriteTeamIds(updated)
            state.copy(favoriteTeamIds = updated)
        }
    }

    fun setDateTab(dateTab: DateTab) {
        _uiState.update { it.copy(selectedDateTab = dateTab) }
        refreshMatches()
    }

    fun setLeagueFilter(leagueId: LeagueId?) {
        _uiState.update { it.copy(selectedLeagueFilter = leagueId) }
    }

    fun setStatusFilter(status: MatchStatus?) {
        _uiState.update { it.copy(selectedStatusFilter = status) }
    }

    fun toggleFavoritesOnly() {
        _uiState.update { it.copy(favoritesOnly = !it.favoritesOnly) }
    }

    fun setSearchQuery(query: String) {
        _uiState.update { it.copy(searchQuery = query) }
    }

    fun clearFilters() {
        _uiState.update {
            it.copy(
                selectedLeagueFilter = null,
                selectedStatusFilter = null,
                favoritesOnly = false,
                searchQuery = ""
            )
        }
    }

    fun setStandingsLeague(leagueId: LeagueId) {
        _uiState.update { it.copy(standingsLeague = leagueId) }
        refreshStandingsAndScorers()
    }

    fun setStatsLeague(leagueId: LeagueId) {
        _uiState.update { it.copy(statsLeague = leagueId) }
        refreshStandingsAndScorers()
    }

    fun setWatchRegionFilter(region: BroadcastRegion?) {
        _uiState.update { it.copy(watchRegionFilter = region) }
    }

    fun resetGuestPreferences() {
        prefs.resetGuestPreferences()
        _uiState.update {
            it.copy(
                language = Language.AR,
                themeMode = ThemeMode.LIGHT,
                region = BroadcastRegion.MENA,
                spoilerFree = false,
                favoriteTeamIds = setOf("rma", "liv"),
                revealedMatchIds = emptySet()
            )
        }
    }

    fun saveAndTestApiKey(rawKey: String) {
        val sanitized = apiClient.sanitizeApiKey(rawKey)
        if (sanitized == null) {
            _uiState.update {
                it.copy(
                    apiState = it.apiState.copy(
                        isTesting = false,
                        error = ApiKeyTestError.INVALID_FORMAT,
                        keySavedSuccess = false,
                        disconnectedNotice = false
                    )
                )
            }
            return
        }

        viewModelScope.launch {
            _uiState.update {
                it.copy(
                    apiState = it.apiState.copy(
                        isTesting = true,
                        error = ApiKeyTestError.NONE,
                        keySavedSuccess = false,
                        disconnectedNotice = false
                    )
                )
            }

            when (val result = apiClient.testApiKey(sanitized)) {
                is KeyVerificationResult.Valid -> {
                    prefs.saveFootballApiKey(sanitized)
                    _uiState.update {
                        it.copy(
                            apiState = ApiConnectionState(
                                connected = true,
                                isTesting = false,
                                error = ApiKeyTestError.NONE,
                                keySavedSuccess = true,
                                disconnectedNotice = false
                            )
                        )
                    }
                    refreshMatches()
                    refreshStandingsAndScorers()
                }
                is KeyVerificationResult.Failed -> {
                    _uiState.update {
                        it.copy(
                            apiState = it.apiState.copy(
                                isTesting = false,
                                error = result.error,
                                keySavedSuccess = false
                            )
                        )
                    }
                }
            }
        }
    }

    fun disconnectApiKey() {
        prefs.clearFootballApiKey()
        _uiState.update {
            it.copy(
                apiState = ApiConnectionState(
                    connected = false,
                    isTesting = false,
                    error = ApiKeyTestError.NONE,
                    keySavedSuccess = false,
                    disconnectedNotice = true
                )
            )
        }
        refreshMatches()
        refreshStandingsAndScorers()
    }

    fun refreshMatches() {
        val apiKey = prefs.getFootballApiKey()
        val dateTab = _uiState.value.selectedDateTab

        if (apiKey == null) {
            viewModelScope.launch {
                _uiState.update { it.copy(isLoading = true) }
                val publicPayload = publicApiClient.fetchMatches(dateTab)
                val publicToday = if (dateTab == DateTab.TODAY) publicPayload else publicApiClient.fetchMatches(DateTab.TODAY)
                if (publicPayload != null) {
                    _uiState.update { state ->
                        state.copy(
                            matches = publicPayload.matches,
                            allTodayMatchesForLive = publicToday?.matches ?: publicPayload.matches,
                            teams = publicPayload.teams,
                            isLiveSource = true,
                            isLoading = false
                        )
                    }
                } else {
                    // Never present old sample fixtures as today's real matches.
                    _uiState.update { state ->
                        state.copy(
                            matches = emptyList(),
                            allTodayMatchesForLive = emptyList(),
                            teams = DemoFootballRepository.TEAMS,
                            isLiveSource = false,
                            isLoading = false
                        )
                    }
                }
            }
            return
        }

        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            // If the configured provider returns no fixtures (for example, the
            // API key plan does not include these competitions), try the public
            // ESPN feed before showing an empty match list.
            val keyedPayload = apiClient.fetchMatches(dateTab, apiKey)
            val livePayload = if (keyedPayload?.matches.isNullOrEmpty()) {
                publicApiClient.fetchMatches(dateTab)
            } else {
                keyedPayload
            }
            val keyedToday = if (dateTab == DateTab.TODAY) {
                keyedPayload
            } else {
                apiClient.fetchMatches(DateTab.TODAY, apiKey)
            }
            val liveToday = if (keyedToday?.matches.isNullOrEmpty()) {
                if (dateTab == DateTab.TODAY && livePayload != null) livePayload
                else publicApiClient.fetchMatches(DateTab.TODAY)
            } else {
                keyedToday
            }

            if (livePayload != null) {
                _uiState.update { state ->
                    state.copy(
                        matches = livePayload.matches,
                        allTodayMatchesForLive = liveToday?.matches ?: emptyList(),
                        teams = livePayload.teams,
                        isLiveSource = true,
                        isLoading = false
                    )
                }
            } else {
                _uiState.update { state ->
                    state.copy(
                        matches = emptyList(),
                        allTodayMatchesForLive = emptyList(),
                        teams = DemoFootballRepository.TEAMS,
                        isLiveSource = false,
                        isLoading = false
                    )
                }
            }
        }
    }

    fun refreshStandingsAndScorers() {
        val apiKey = prefs.getFootballApiKey()
        val standingsLeague = _uiState.value.standingsLeague
        val statsLeague = _uiState.value.statsLeague

        if (apiKey == null) {
            _uiState.update { state ->
                state.copy(
                    standings = DemoFootballRepository.STANDINGS[standingsLeague].orEmpty(),
                    scorers = DemoFootballRepository.SCORERS[statsLeague].orEmpty(),
                    teams = DemoFootballRepository.TEAMS
                )
            }
            return
        }

        viewModelScope.launch {
            val liveStandings = apiClient.fetchStandings(standingsLeague, apiKey)
            val liveScorers = apiClient.fetchScorers(statsLeague, apiKey)

            _uiState.update { state ->
                val mergedTeams = state.teams.toMutableMap().apply {
                    liveStandings?.teams?.let { putAll(it) }
                    liveScorers?.teams?.let { putAll(it) }
                }
                state.copy(
                    standings = liveStandings?.standings ?: DemoFootballRepository.STANDINGS[standingsLeague].orEmpty(),
                    scorers = liveScorers?.scorers ?: DemoFootballRepository.SCORERS[statsLeague].orEmpty(),
                    teams = mergedTeams,
                    isLiveSource = liveStandings != null || liveScorers != null || state.isLiveSource
                )
            }
        }
    }

    fun openOfficialBroadcasterUrl(context: Context, rawUrl: String) {
        val parsed = Uri.parse(rawUrl)
        val scheme = parsed.scheme?.lowercase()
        val host = parsed.host?.lowercase()
        if (scheme != "https" || host.isNullOrBlank()) return
        val intent = Intent(Intent.ACTION_VIEW, parsed).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        try {
            context.startActivity(intent)
        } catch (_: Exception) {
        }
    }
}
