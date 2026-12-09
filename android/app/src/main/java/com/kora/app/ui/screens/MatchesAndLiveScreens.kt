package com.kora.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.kora.app.data.DemoFootballRepository
import com.kora.app.i18n.KoraStrings
import com.kora.app.model.*
import com.kora.app.ui.components.*
import com.kora.app.viewmodel.KoraUiState
import com.kora.app.viewmodel.KoraViewModel

@Composable
fun MatchesHomeScreen(
    state: KoraUiState,
    viewModel: KoraViewModel
) {
    val s = KoraStrings.get(state.language)
    val context = LocalContext.current
    val leaguesMap = DemoFootballRepository.LEAGUES.associateBy { it.id }

    val filteredMatches = remember(
        state.matches,
        state.selectedLeagueFilter,
        state.selectedStatusFilter,
        state.favoritesOnly,
        state.favoriteTeamIds,
        state.searchQuery,
        state.teams
    ) {
        val query = state.searchQuery.trim().lowercase()
        state.matches.filter { match ->
            if (state.selectedLeagueFilter != null && match.leagueId != state.selectedLeagueFilter) return@filter false
            if (state.selectedStatusFilter != null) {
                if (state.selectedStatusFilter == MatchStatus.LIVE) {
                    if (match.status != MatchStatus.LIVE && match.status != MatchStatus.HT) return@filter false
                } else if (match.status != state.selectedStatusFilter) {
                    return@filter false
                }
            }
            if (state.favoritesOnly &&
                match.homeTeamId !in state.favoriteTeamIds &&
                match.awayTeamId !in state.favoriteTeamIds
            ) return@filter false

            if (query.isNotEmpty()) {
                val home = state.teams[match.homeTeamId]
                val away = state.teams[match.awayTeamId]
                val league = leaguesMap[match.leagueId]
                val haystack = listOfNotNull(
                    home?.nameAr, home?.nameEn,
                    away?.nameAr, away?.nameEn,
                    league?.nameAr, league?.nameEn
                ).joinToString(" ").lowercase()
                if (!haystack.contains(query)) return@filter false
            }
            true
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            DataSourceNoticeBanner(isLiveSource = state.isLiveSource, language = state.language)
        }

        // Date Tab Switcher: Yesterday / Today / Tomorrow
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(10.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant)
                    .padding(4.dp),
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                listOf(
                    DateTab.YESTERDAY to s.yesterday,
                    DateTab.TODAY to s.today,
                    DateTab.TOMORROW to s.tomorrow
                ).forEach { (tab, label) ->
                    val selected = state.selectedDateTab == tab
                    Surface(
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 38.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .clickable { viewModel.setDateTab(tab) },
                        shape = RoundedCornerShape(8.dp),
                        color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(
                                text = label,
                                color = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant,
                                style = MaterialTheme.typography.titleSmall,
                                maxLines = 1
                            )
                        }
                    }
                }
            }
        }

        // Search Input
        item {
            OutlinedTextField(
                value = state.searchQuery,
                onValueChange = { viewModel.setSearchQuery(it) },
                placeholder = {
                    Text(
                        text = s.searchPlaceholder,
                        style = MaterialTheme.typography.bodySmall
                    )
                },
                leadingIcon = {
                    Icon(Icons.Outlined.Search, contentDescription = null)
                },
                trailingIcon = {
                    if (state.searchQuery.isNotEmpty()) {
                        IconButton(onClick = { viewModel.setSearchQuery("") }) {
                            Icon(Icons.Outlined.Close, contentDescription = null)
                        }
                    }
                },
                singleLine = true,
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.fillMaxWidth()
            )
        }

        // 7 European Competitions Filter
        item {
            LeagueFilterRow(
                selectedLeague = state.selectedLeagueFilter,
                onSelectLeague = { viewModel.setLeagueFilter(it) },
                language = state.language
            )
        }

        // Status & Favorites Filter Row
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FilterTabButton(
                    label = s.allStatuses,
                    selected = state.selectedStatusFilter == null && !state.favoritesOnly,
                    onClick = { viewModel.clearFilters() }
                )
                FilterTabButton(
                    label = s.statusLive,
                    selected = state.selectedStatusFilter == MatchStatus.LIVE,
                    onClick = {
                        viewModel.setStatusFilter(
                            if (state.selectedStatusFilter == MatchStatus.LIVE) null else MatchStatus.LIVE
                        )
                    }
                )
                FilterTabButton(
                    label = s.statusUpcoming,
                    selected = state.selectedStatusFilter == MatchStatus.UPCOMING,
                    onClick = {
                        viewModel.setStatusFilter(
                            if (state.selectedStatusFilter == MatchStatus.UPCOMING) null else MatchStatus.UPCOMING
                        )
                    }
                )
                FilterTabButton(
                    label = s.statusFinished,
                    selected = state.selectedStatusFilter == MatchStatus.FINISHED,
                    onClick = {
                        viewModel.setStatusFilter(
                            if (state.selectedStatusFilter == MatchStatus.FINISHED) null else MatchStatus.FINISHED
                        )
                    }
                )
                FilterTabButton(
                    label = s.favoritesOnly,
                    selected = state.favoritesOnly,
                    onClick = { viewModel.toggleFavoritesOnly() }
                )
            }
        }

        if (state.isLoading) {
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 32.dp),
                    contentAlignment = Alignment.Center
                ) {
                    CircularProgressIndicator(color = MaterialTheme.colorScheme.primary)
                }
            }
        } else if (filteredMatches.isEmpty()) {
            item {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                ) {
                    Column(
                        modifier = Modifier.padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = s.noMatchesTitle,
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                        Text(
                            text = s.noMatchesDesc,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Button(
                            onClick = { viewModel.clearFilters() },
                            shape = RoundedCornerShape(8.dp)
                        ) {
                            Text(text = s.clearFilters)
                        }
                    }
                }
            }
        } else {
            items(filteredMatches, key = { it.id }) { match ->
                MatchCardItem(
                    match = match,
                    homeTeam = state.teams[match.homeTeamId],
                    awayTeam = state.teams[match.awayTeamId],
                    league = leaguesMap[match.leagueId],
                    language = state.language,
                    preferredRegion = state.region,
                    spoilerFree = state.spoilerFree,
                    isRevealed = match.id in state.revealedMatchIds,
                    isFavoriteMatch = match.homeTeamId in state.favoriteTeamIds || match.awayTeamId in state.favoriteTeamIds,
                    onRevealScore = { viewModel.toggleRevealMatchScore(match.id) },
                    onToggleFavoriteHome = { viewModel.toggleFavoriteTeam(match.homeTeamId) },
                    onOpenMatchCenter = { viewModel.openMatchCenter(match.id) },
                    onLaunchStream = { url -> viewModel.openOfficialBroadcasterUrl(context, url) }
                )
            }
        }
    }
}

@Composable
fun LiveMatchesScreen(
    state: KoraUiState,
    viewModel: KoraViewModel
) {
    val s = KoraStrings.get(state.language)
    val context = LocalContext.current
    val leaguesMap = DemoFootballRepository.LEAGUES.associateBy { it.id }

    val liveMatches = state.allTodayMatchesForLive.filter {
        it.status == MatchStatus.LIVE || it.status == MatchStatus.HT
    }
    val upcomingToday = state.allTodayMatchesForLive.filter { it.status == MatchStatus.UPCOMING }
    val finishedToday = state.allTodayMatchesForLive.filter { it.status == MatchStatus.FINISHED }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = s.livePageTitle,
                        style = MaterialTheme.typography.headlineSmall,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = s.livePageSubtitle,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                OutlinedButton(
                    onClick = { viewModel.refreshMatches() },
                    shape = RoundedCornerShape(8.dp),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                ) {
                    Icon(
                        imageVector = Icons.Outlined.Refresh,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(text = s.refreshNow, maxLines = 1)
                }
            }
        }

        item {
            DataSourceNoticeBanner(isLiveSource = state.isLiveSource, language = state.language)
        }

        if (liveMatches.isEmpty()) {
            item {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                ) {
                    Column(
                        modifier = Modifier.padding(20.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = s.noLiveNowTitle,
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                        Text(
                            text = s.noLiveNowDesc,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        } else {
            items(liveMatches, key = { "live-${it.id}" }) { match ->
                MatchCardItem(
                    match = match,
                    homeTeam = state.teams[match.homeTeamId],
                    awayTeam = state.teams[match.awayTeamId],
                    league = leaguesMap[match.leagueId],
                    language = state.language,
                    preferredRegion = state.region,
                    spoilerFree = state.spoilerFree,
                    isRevealed = match.id in state.revealedMatchIds,
                    isFavoriteMatch = match.homeTeamId in state.favoriteTeamIds || match.awayTeamId in state.favoriteTeamIds,
                    onRevealScore = { viewModel.toggleRevealMatchScore(match.id) },
                    onToggleFavoriteHome = { viewModel.toggleFavoriteTeam(match.homeTeamId) },
                    onOpenMatchCenter = { viewModel.openMatchCenter(match.id) },
                    onLaunchStream = { url -> viewModel.openOfficialBroadcasterUrl(context, url) }
                )
            }
        }

        if (upcomingToday.isNotEmpty()) {
            item {
                Text(
                    text = s.liveUpcomingToday,
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onBackground,
                    modifier = Modifier.padding(top = 8.dp)
                )
            }
            items(upcomingToday, key = { "up-${it.id}" }) { match ->
                MatchCardItem(
                    match = match,
                    homeTeam = state.teams[match.homeTeamId],
                    awayTeam = state.teams[match.awayTeamId],
                    league = leaguesMap[match.leagueId],
                    language = state.language,
                    preferredRegion = state.region,
                    spoilerFree = state.spoilerFree,
                    isRevealed = match.id in state.revealedMatchIds,
                    isFavoriteMatch = match.homeTeamId in state.favoriteTeamIds || match.awayTeamId in state.favoriteTeamIds,
                    onRevealScore = { viewModel.toggleRevealMatchScore(match.id) },
                    onToggleFavoriteHome = { viewModel.toggleFavoriteTeam(match.homeTeamId) },
                    onOpenMatchCenter = { viewModel.openMatchCenter(match.id) },
                    onLaunchStream = { url -> viewModel.openOfficialBroadcasterUrl(context, url) }
                )
            }
        }

        if (finishedToday.isNotEmpty()) {
            item {
                Text(
                    text = s.previousResultsTitle,
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onBackground,
                    modifier = Modifier.padding(top = 8.dp)
                )
            }
            items(finishedToday, key = { "fin-${it.id}" }) { match ->
                MatchCardItem(
                    match = match,
                    homeTeam = state.teams[match.homeTeamId],
                    awayTeam = state.teams[match.awayTeamId],
                    league = leaguesMap[match.leagueId],
                    language = state.language,
                    preferredRegion = state.region,
                    spoilerFree = state.spoilerFree,
                    isRevealed = match.id in state.revealedMatchIds,
                    isFavoriteMatch = match.homeTeamId in state.favoriteTeamIds || match.awayTeamId in state.favoriteTeamIds,
                    onRevealScore = { viewModel.toggleRevealMatchScore(match.id) },
                    onToggleFavoriteHome = { viewModel.toggleFavoriteTeam(match.homeTeamId) },
                    onOpenMatchCenter = { viewModel.openMatchCenter(match.id) },
                    onLaunchStream = { url -> viewModel.openOfficialBroadcasterUrl(context, url) }
                )
            }
        }
    }
}
