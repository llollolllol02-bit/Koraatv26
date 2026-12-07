package com.kora.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kora.app.i18n.KoraStrings
import com.kora.app.model.Language
import com.kora.app.model.NavDestination
import com.kora.app.ui.components.ClubCrestBadge
import com.kora.app.ui.components.DataSourceNoticeBanner
import com.kora.app.ui.components.LeagueFilterRow
import com.kora.app.viewmodel.KoraUiState
import com.kora.app.viewmodel.KoraViewModel

@Composable
fun StandingsScreen(
    state: KoraUiState,
    viewModel: KoraViewModel
) {
    val s = KoraStrings.get(state.language)

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            StandingsStatsModeToggle(
                language = state.language,
                activeDestination = NavDestination.STANDINGS,
                onSwitch = { viewModel.navigateTo(it) }
            )
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = s.standingsTitle,
                    style = MaterialTheme.typography.headlineSmall,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = s.standingsSubtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        item {
            DataSourceNoticeBanner(isLiveSource = state.isLiveSource, language = state.language)
        }

        item {
            LeagueFilterRow(
                selectedLeague = state.standingsLeague,
                onSelectLeague = { if (it != null) viewModel.setStandingsLeague(it) },
                language = state.language,
                includeAllOption = false
            )
        }

        // Table Header + Rows Container
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(MaterialTheme.colorScheme.surfaceVariant)
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(text = s.posCol, modifier = Modifier.width(26.dp), style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                        Text(text = s.teamCol, modifier = Modifier.weight(1f), style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                        Text(text = s.playedCol, modifier = Modifier.width(28.dp), textAlign = TextAlign.Center, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                        Text(text = s.wonCol, modifier = Modifier.width(26.dp), textAlign = TextAlign.Center, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                        Text(text = s.drawnCol, modifier = Modifier.width(26.dp), textAlign = TextAlign.Center, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                        Text(text = s.lostCol, modifier = Modifier.width(26.dp), textAlign = TextAlign.Center, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                        Text(text = s.gdCol, modifier = Modifier.width(34.dp), textAlign = TextAlign.Center, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                        Text(text = s.ptsCol, modifier = Modifier.width(36.dp), textAlign = TextAlign.End, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                    }

                    state.standings.forEach { row ->
                        val team = state.teams[row.teamId]
                        val gd = row.goalsFor - row.goalsAgainst
                        HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 12.dp, vertical = 11.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "${row.position}",
                                modifier = Modifier.width(26.dp),
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp
                            )
                            Row(
                                modifier = Modifier.weight(1f),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                ClubCrestBadge(code = team?.code ?: "FC", sizeDp = 24)
                                Text(
                                    text = if (state.language == Language.AR) team?.shortAr ?: "-" else team?.shortEn ?: "-",
                                    style = MaterialTheme.typography.bodySmall,
                                    fontWeight = FontWeight.SemiBold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            Text(text = "${row.played}", modifier = Modifier.width(28.dp), textAlign = TextAlign.Center, fontFamily = FontFamily.Monospace, fontSize = 12.sp)
                            Text(text = "${row.won}", modifier = Modifier.width(26.dp), textAlign = TextAlign.Center, fontFamily = FontFamily.Monospace, fontSize = 12.sp)
                            Text(text = "${row.drawn}", modifier = Modifier.width(26.dp), textAlign = TextAlign.Center, fontFamily = FontFamily.Monospace, fontSize = 12.sp)
                            Text(text = "${row.lost}", modifier = Modifier.width(26.dp), textAlign = TextAlign.Center, fontFamily = FontFamily.Monospace, fontSize = 12.sp)
                            Text(
                                text = if (gd > 0) "+$gd" else "$gd",
                                modifier = Modifier.width(34.dp),
                                textAlign = TextAlign.Center,
                                fontFamily = FontFamily.Monospace,
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                text = "${row.points}",
                                modifier = Modifier.width(36.dp),
                                textAlign = TextAlign.End,
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 13.sp
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun StatsScreen(
    state: KoraUiState,
    viewModel: KoraViewModel
) {
    val s = KoraStrings.get(state.language)

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            StandingsStatsModeToggle(
                language = state.language,
                activeDestination = NavDestination.STATS,
                onSwitch = { viewModel.navigateTo(it) }
            )
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = s.statsTitle,
                    style = MaterialTheme.typography.headlineSmall,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = s.statsSubtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        item {
            LeagueFilterRow(
                selectedLeague = state.statsLeague,
                onSelectLeague = { if (it != null) viewModel.setStatsLeague(it) },
                language = state.language,
                includeAllOption = false
            )
        }

        item {
            Text(
                text = s.topScorersTitle,
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.onBackground
            )
        }

        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(MaterialTheme.colorScheme.surfaceVariant)
                            .padding(horizontal = 12.dp, vertical = 10.dp)
                    ) {
                        Text(text = s.posCol, modifier = Modifier.width(26.dp), style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                        Text(text = s.playerCol, modifier = Modifier.weight(1f), style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                        Text(text = s.goalsCol, modifier = Modifier.width(42.dp), textAlign = TextAlign.Center, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                        Text(text = s.assistsCol, modifier = Modifier.width(42.dp), textAlign = TextAlign.Center, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                        Text(text = s.xgCol, modifier = Modifier.width(42.dp), textAlign = TextAlign.End, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                    }

                    state.scorers.forEach { sc ->
                        val team = state.teams[sc.teamId]
                        HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 12.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "${sc.rank}",
                                modifier = Modifier.width(26.dp),
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = if (state.language == Language.AR) sc.playerAr else sc.playerEn,
                                    style = MaterialTheme.typography.titleSmall,
                                    color = MaterialTheme.colorScheme.onBackground,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = if (state.language == Language.AR) team?.shortAr ?: "-" else team?.shortEn ?: "-",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 1
                                )
                            }
                            Text(
                                text = "${sc.goals}",
                                modifier = Modifier.width(42.dp),
                                textAlign = TextAlign.Center,
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 14.sp
                            )
                            Text(
                                text = "${sc.assists}",
                                modifier = Modifier.width(42.dp),
                                textAlign = TextAlign.Center,
                                fontFamily = FontFamily.Monospace,
                                fontSize = 13.sp
                            )
                            Text(
                                text = "${sc.xg}",
                                modifier = Modifier.width(42.dp),
                                textAlign = TextAlign.End,
                                fontFamily = FontFamily.Monospace,
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        }

        // Club Attacking Leaders
        val topAttack = state.standings.sortedByDescending { it.goalsFor }.take(4)
        if (topAttack.isNotEmpty()) {
            item {
                Text(
                    text = s.attackLeaders,
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onBackground,
                    modifier = Modifier.padding(top = 6.dp)
                )
            }
            items(topAttack, key = { "att-${it.teamId}" }) { row ->
                val team = state.teams[row.teamId]
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            ClubCrestBadge(code = team?.code ?: "FC", sizeDp = 28)
                            Text(
                                text = if (state.language == Language.AR) team?.nameAr ?: "-" else team?.nameEn ?: "-",
                                style = MaterialTheme.typography.titleSmall
                            )
                        }
                        Text(
                            text = "${row.goalsFor}",
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 16.sp
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun StandingsStatsModeToggle(
    language: Language,
    activeDestination: NavDestination,
    onSwitch: (NavDestination) -> Unit
) {
    val s = KoraStrings.get(language)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant)
            .padding(4.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        listOf(
            NavDestination.STANDINGS to s.navStandings,
            NavDestination.STATS to s.navStats
        ).forEach { (dest, label) ->
            val selected = activeDestination == dest
            Surface(
                modifier = Modifier
                    .weight(1f)
                    .heightIn(min = 38.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .clickable { onSwitch(dest) },
                shape = RoundedCornerShape(8.dp),
                color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Text(
                        text = label,
                        style = MaterialTheme.typography.titleSmall,
                        color = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1
                    )
                }
            }
        }
    }
}
