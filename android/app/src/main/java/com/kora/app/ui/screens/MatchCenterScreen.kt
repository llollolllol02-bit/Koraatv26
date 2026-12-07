package com.kora.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.OpenInNew
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kora.app.data.DemoFootballRepository
import com.kora.app.i18n.KoraStrings
import com.kora.app.model.*
import com.kora.app.ui.components.ClubCrestBadge
import com.kora.app.viewmodel.KoraUiState
import com.kora.app.viewmodel.KoraViewModel

private enum class MatchCenterTab {
    TIMELINE,
    STATS,
    LINEUPS,
    BROADCAST
}

@Composable
fun MatchCenterScreen(
    matchId: String,
    state: KoraUiState,
    viewModel: KoraViewModel
) {
    val s = KoraStrings.get(state.language)
    val context = LocalContext.current
    val match = state.matches.firstOrNull { it.id == matchId }
        ?: state.allTodayMatchesForLive.firstOrNull { it.id == matchId }
        ?: DemoFootballRepository.MATCHES.firstOrNull { it.id == matchId }

    if (match == null) {
        viewModel.closeMatchCenter()
        return
    }

    val home = state.teams[match.homeTeamId]
    val away = state.teams[match.awayTeamId]
    val league = DemoFootballRepository.LEAGUES.firstOrNull { it.id == match.leagueId }
    var activeTab by remember { mutableStateOf(MatchCenterTab.TIMELINE) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            TextButton(
                onClick = { viewModel.closeMatchCenter() },
                contentPadding = PaddingValues(horizontal = 4.dp, vertical = 4.dp)
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Outlined.ArrowBack,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(text = s.backLabel)
            }
        }

        // Match Scoreboard Hero
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = if (state.language == Language.AR) {
                                "${league?.nameAr ?: ""} · ${match.roundAr}"
                            } else {
                                "${league?.nameEn ?: ""} · ${match.roundEn}"
                            },
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        if (match.isDemo) {
                            Text(
                                text = s.demoTag,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(
                            modifier = Modifier.weight(1f),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            ClubCrestBadge(code = home?.code ?: "HOM", sizeDp = 44)
                            Text(
                                text = if (state.language == Language.AR) home?.nameAr ?: "-" else home?.nameEn ?: "-",
                                style = MaterialTheme.typography.titleSmall,
                                color = MaterialTheme.colorScheme.onBackground
                            )
                        }

                        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(
                                    text = if (match.status == MatchStatus.UPCOMING) {
                                        match.kickoffTime
                                    } else {
                                        "${match.homeScore ?: 0} - ${match.awayScore ?: 0}"
                                    },
                                    fontFamily = FontFamily.Monospace,
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 28.sp,
                                    color = MaterialTheme.colorScheme.onBackground
                                )
                                Text(
                                    text = when (match.status) {
                                        MatchStatus.LIVE -> "${s.statusLive} ${match.minute ?: ""}'"
                                        MatchStatus.HT -> s.statusHT
                                        MatchStatus.FINISHED -> s.statusFinished
                                        MatchStatus.UPCOMING -> s.statusUpcoming
                                    },
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        Column(
                            modifier = Modifier.weight(1f),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            ClubCrestBadge(code = away?.code ?: "AWY", sizeDp = 44)
                            Text(
                                text = if (state.language == Language.AR) away?.nameAr ?: "-" else away?.nameEn ?: "-",
                                style = MaterialTheme.typography.titleSmall,
                                color = MaterialTheme.colorScheme.onBackground
                            )
                        }
                    }

                    HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                    Text(
                        text = "${s.venueLabel}: ${if (state.language == Language.AR) match.venueAr else match.venueEn}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        // Section Tabs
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
                    MatchCenterTab.TIMELINE to s.timelineTab,
                    MatchCenterTab.STATS to s.statsTab,
                    MatchCenterTab.LINEUPS to s.lineupsTab,
                    MatchCenterTab.BROADCAST to s.broadcastTab
                ).forEach { (tab, label) ->
                    val selected = activeTab == tab
                    Surface(
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 38.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .clickable { activeTab = tab },
                        shape = RoundedCornerShape(8.dp),
                        color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(
                                text = label,
                                style = MaterialTheme.typography.labelSmall,
                                color = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant,
                                fontWeight = FontWeight.SemiBold,
                                maxLines = 1
                            )
                        }
                    }
                }
            }
        }

        when (activeTab) {
            MatchCenterTab.TIMELINE -> {
                if (match.events.isEmpty()) {
                    item {
                        EmptyDetailCard(s.noEventsYet)
                    }
                } else {
                    items(match.events, key = { it.id }) { ev ->
                        Surface(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                        ) {
                            Row(
                                modifier = Modifier.padding(14.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Text(
                                    text = "${ev.minute}'",
                                    fontFamily = FontFamily.Monospace,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onBackground
                                )
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = if (state.language == Language.AR) ev.playerAr else ev.playerEn,
                                        style = MaterialTheme.typography.titleSmall,
                                        color = MaterialTheme.colorScheme.onBackground
                                    )
                                    val assist = if (state.language == Language.AR) ev.assistAr else ev.assistEn
                                    if (!assist.isNullOrBlank()) {
                                        Text(
                                            text = assist,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                                Text(
                                    text = ev.type.name.replace('_', ' '),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }

            MatchCenterTab.STATS -> {
                val stats = match.stats
                if (stats == null) {
                    item { EmptyDetailCard(s.noEventsYet) }
                } else {
                    item {
                        Surface(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(14.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                        ) {
                            Column(
                                modifier = Modifier.padding(16.dp),
                                verticalArrangement = Arrangement.spacedBy(14.dp)
                            ) {
                                StatBarRow(s.statPossession, "${stats.homePossession}%", "${stats.awayPossession}%", stats.homePossession.toFloat(), stats.awayPossession.toFloat())
                                StatBarRow(s.statShots, "${stats.homeShots}", "${stats.awayShots}", stats.homeShots.toFloat(), stats.awayShots.toFloat())
                                StatBarRow(s.statShotsOnTarget, "${stats.homeShotsOnTarget}", "${stats.awayShotsOnTarget}", stats.homeShotsOnTarget.toFloat(), stats.awayShotsOnTarget.toFloat())
                                StatBarRow(s.statXg, "${stats.homeXg}", "${stats.awayXg}", stats.homeXg.toFloat(), stats.awayXg.toFloat())
                                StatBarRow(s.statCorners, "${stats.homeCorners}", "${stats.awayCorners}", stats.homeCorners.toFloat(), stats.awayCorners.toFloat())
                                StatBarRow(s.statFouls, "${stats.homeFouls}", "${stats.awayFouls}", stats.homeFouls.toFloat(), stats.awayFouls.toFloat())
                                StatBarRow(s.statPasses, "${stats.homePasses}", "${stats.awayPasses}", stats.homePasses.toFloat(), stats.awayPasses.toFloat())
                            }
                        }
                    }
                }
            }

            MatchCenterTab.LINEUPS -> {
                val lineups = match.lineups
                if (lineups == null) {
                    item { EmptyDetailCard(s.lineupsUnavailable) }
                } else {
                    item {
                        Surface(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(14.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(16.dp),
                                horizontalArrangement = Arrangement.spacedBy(16.dp)
                            ) {
                                Column(
                                    modifier = Modifier.weight(1f),
                                    verticalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Text(
                                        text = "${if (state.language == Language.AR) home?.shortAr else home?.shortEn} (${lineups.homeFormation})",
                                        style = MaterialTheme.typography.titleSmall,
                                        color = MaterialTheme.colorScheme.onBackground
                                    )
                                    lineups.homeStarting.forEach { p ->
                                        Text(text = p, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                }
                                Column(
                                    modifier = Modifier.weight(1f),
                                    verticalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Text(
                                        text = "${if (state.language == Language.AR) away?.shortAr else away?.shortEn} (${lineups.awayFormation})",
                                        style = MaterialTheme.typography.titleSmall,
                                        color = MaterialTheme.colorScheme.onBackground
                                    )
                                    lineups.awayStarting.forEach { p ->
                                        Text(text = p, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                }
                            }
                        }
                    }
                }
            }

            MatchCenterTab.BROADCAST -> {
                items(match.broadcasters, key = { it.id }) { b ->
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column(
                                modifier = Modifier.weight(1f),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(
                                    text = b.channelLabel,
                                    style = MaterialTheme.typography.titleSmall,
                                    color = MaterialTheme.colorScheme.onBackground
                                )
                                Text(
                                    text = "${KoraStrings.regionLabel(state.language, b.region)} · ${b.quality} · ${if (state.language == Language.AR) b.commentaryAr else b.commentaryEn}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Button(
                                onClick = { viewModel.openOfficialBroadcasterUrl(context, b.officialUrl) },
                                shape = RoundedCornerShape(8.dp)
                            ) {
                                Text(text = s.watchOnChannel, maxLines = 1)
                                Spacer(modifier = Modifier.width(4.dp))
                                Icon(Icons.Outlined.OpenInNew, contentDescription = null, modifier = Modifier.size(14.dp))
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun EmptyDetailCard(text: String) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(14.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Text(
            text = text,
            modifier = Modifier.padding(18.dp),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
private fun StatBarRow(
    label: String,
    homeValue: String,
    awayValue: String,
    homeNum: Float,
    awayNum: Float
) {
    val total = (homeNum + awayNum).coerceAtLeast(1f)
    val homeFrac = (homeNum / total).coerceIn(0.05f, 0.95f)
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(text = homeValue, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, fontSize = 13.sp)
            Text(text = label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(text = awayValue, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, fontSize = 13.sp)
        }
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(6.dp)
                .clip(RoundedCornerShape(3.dp))
                .background(MaterialTheme.colorScheme.surfaceVariant)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxHeight()
                    .weight(homeFrac)
                    .background(MaterialTheme.colorScheme.onBackground)
            )
            Box(
                modifier = Modifier
                    .fillMaxHeight()
                    .weight(1f - homeFrac)
                    .background(MaterialTheme.colorScheme.outlineVariant)
            )
        }
    }
}
