package com.kora.app.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.kora.app.data.DemoFootballRepository
import com.kora.app.i18n.KoraStrings
import com.kora.app.model.*

@Composable
fun ClubCrestBadge(
    code: String,
    inverted: Boolean = false,
    sizeDp: Int = 34
) {
    val bg = if (inverted) MaterialTheme.colorScheme.onBackground else MaterialTheme.colorScheme.surfaceVariant
    val fg = if (inverted) MaterialTheme.colorScheme.background else MaterialTheme.colorScheme.onBackground
    val borderCol = if (inverted) MaterialTheme.colorScheme.onBackground else MaterialTheme.colorScheme.outline

    Box(
        modifier = Modifier
            .size(sizeDp.dp)
            .clip(RoundedCornerShape(8.dp))
            .background(bg)
            .border(1.dp, borderCol, RoundedCornerShape(8.dp)),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = code.take(3).uppercase(),
            color = fg,
            fontSize = (sizeDp * 0.30f).sp,
            fontWeight = FontWeight.Bold,
            fontFamily = FontFamily.Monospace,
            maxLines = 1
        )
    }
}

@Composable
fun DataSourceNoticeBanner(
    isLiveSource: Boolean,
    language: Language,
    modifier: Modifier = Modifier
) {
    val s = KoraStrings.get(language)
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(10.dp),
        color = MaterialTheme.colorScheme.surfaceVariant,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Icon(
                imageVector = if (isLiveSource) Icons.Outlined.CheckCircle else Icons.Outlined.Info,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onBackground,
                modifier = Modifier.size(18.dp)
            )
            Text(
                text = if (isLiveSource) s.liveNotice else s.demoNotice,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onBackground
            )
        }
    }
}

@Composable
fun LeagueFilterRow(
    selectedLeague: LeagueId?,
    onSelectLeague: (LeagueId?) -> Unit,
    language: Language,
    includeAllOption: Boolean = true
) {
    val s = KoraStrings.get(language)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        if (includeAllOption) {
            FilterTabButton(
                label = s.allLeagues,
                selected = selectedLeague == null,
                onClick = { onSelectLeague(null) }
            )
        }
        DemoFootballRepository.LEAGUES.forEach { league ->
            FilterTabButton(
                label = if (language == Language.AR) league.nameAr else league.nameEn,
                selected = selectedLeague == league.id,
                onClick = { onSelectLeague(league.id) }
            )
        }
    }
}

@Composable
fun FilterTabButton(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .heightIn(min = 38.dp)
            .clip(RoundedCornerShape(8.dp))
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(8.dp),
        color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface,
        border = BorderStroke(
            1.dp,
            if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline
        )
    ) {
        Box(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = label,
                color = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface,
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                softWrap = false,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
fun MatchCardItem(
    match: Match,
    homeTeam: Team?,
    awayTeam: Team?,
    league: League?,
    language: Language,
    preferredRegion: BroadcastRegion,
    spoilerFree: Boolean,
    isRevealed: Boolean,
    isFavoriteMatch: Boolean,
    onRevealScore: () -> Unit,
    onToggleFavoriteHome: () -> Unit,
    onOpenMatchCenter: () -> Unit,
    onLaunchStream: (String) -> Unit
) {
    val s = KoraStrings.get(language)
    val shouldHideScore = spoilerFree && !isRevealed && match.status != MatchStatus.UPCOMING
    val primaryBroadcaster = match.broadcasters.firstOrNull { it.region == preferredRegion }
        ?: match.broadcasters.firstOrNull()

    val statusText = when (match.status) {
        MatchStatus.LIVE -> if (match.minute != null) "${s.statusLive} ${match.minute}'" else s.statusLive
        MatchStatus.HT -> s.statusHT
        MatchStatus.FINISHED -> s.statusFinished
        MatchStatus.UPCOMING -> match.kickoffTime
    }

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .clickable(onClick = onOpenMatchCenter),
        shape = RoundedCornerShape(14.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            // Header: League + Demo Tag + Status
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    modifier = Modifier.weight(1f),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text(
                        text = if (language == Language.AR) league?.nameAr ?: "" else league?.nameEn ?: "",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    if (match.isDemo) {
                        Text(
                            text = "· ${s.demoTag}",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1
                        )
                    }
                }

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = statusText,
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = if (match.status == MatchStatus.LIVE) FontWeight.Bold else FontWeight.SemiBold,
                        color = if (match.status == MatchStatus.LIVE) {
                            MaterialTheme.colorScheme.onBackground
                        } else {
                            MaterialTheme.colorScheme.onSurfaceVariant
                        },
                        maxLines = 1
                    )
                    IconButton(
                        onClick = onToggleFavoriteHome,
                        modifier = Modifier.size(28.dp)
                    ) {
                        Icon(
                            imageVector = if (isFavoriteMatch) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.onBackground,
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }
            }

            // Scoreboard Row (forced LTR numeric box for scores so home - away order stays consistent)
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                // Home Club
                Row(
                    modifier = Modifier.weight(1f),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    ClubCrestBadge(code = homeTeam?.code ?: "HOM", sizeDp = 32)
                    Text(
                        text = if (language == Language.AR) homeTeam?.shortAr ?: "-" else homeTeam?.shortEn ?: "-",
                        style = MaterialTheme.typography.titleSmall,
                        color = MaterialTheme.colorScheme.onBackground,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                // Score / Kickoff Box
                CompositionLocalProviderForScore {
                    Surface(
                        modifier = Modifier
                            .widthIn(min = 74.dp)
                            .then(
                                if (shouldHideScore) {
                                    Modifier.clickable(onClick = onRevealScore)
                                } else Modifier
                            ),
                        shape = RoundedCornerShape(8.dp),
                        color = if (match.status == MatchStatus.LIVE && !shouldHideScore) {
                            MaterialTheme.colorScheme.primary
                        } else {
                            MaterialTheme.colorScheme.surfaceVariant
                        }
                    ) {
                        Box(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            val boxFg = if (match.status == MatchStatus.LIVE && !shouldHideScore) {
                                MaterialTheme.colorScheme.onPrimary
                            } else {
                                MaterialTheme.colorScheme.onBackground
                            }
                            if (shouldHideScore) {
                                Text(
                                    text = s.revealScore,
                                    color = boxFg,
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.SemiBold,
                                    maxLines = 1
                                )
                            } else if (match.status == MatchStatus.UPCOMING) {
                                Text(
                                    text = match.kickoffTime,
                                    color = boxFg,
                                    style = MaterialTheme.typography.labelMedium,
                                    maxLines = 1
                                )
                            } else {
                                Text(
                                    text = "${match.homeScore ?: 0} - ${match.awayScore ?: 0}",
                                    color = boxFg,
                                    fontFamily = FontFamily.Monospace,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 15.sp,
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }

                // Away Club
                Row(
                    modifier = Modifier.weight(1f),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.End)
                ) {
                    Text(
                        text = if (language == Language.AR) awayTeam?.shortAr ?: "-" else awayTeam?.shortEn ?: "-",
                        style = MaterialTheme.typography.titleSmall,
                        color = MaterialTheme.colorScheme.onBackground,
                        textAlign = TextAlign.End,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f, fill = false)
                    )
                    ClubCrestBadge(code = awayTeam?.code ?: "AWY", sizeDp = 32)
                }
            }

            // Footer: Broadcaster + Action
            HorizontalDivider(color = MaterialTheme.colorScheme.outline)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (primaryBroadcaster != null) {
                    Text(
                        text = "${primaryBroadcaster.channelLabel} · ${primaryBroadcaster.quality}",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    if (primaryBroadcaster.officialUrl.startsWith("https://")) {
                        OutlinedButton(
                            onClick = { onLaunchStream(primaryBroadcaster.officialUrl) },
                            shape = RoundedCornerShape(8.dp),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                            modifier = Modifier.heightIn(min = 34.dp)
                        ) {
                            Text(
                                text = s.watchOnChannel,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onBackground,
                                maxLines = 1
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Icon(
                                imageVector = Icons.Outlined.OpenInNew,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.onBackground,
                                modifier = Modifier.size(13.dp)
                            )
                        }
                    } else {
                        Text(
                            text = s.channelLinkUnavailable,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                } else {
                    Text(
                        text = s.channelLinkUnavailable,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}

@Composable
private fun CompositionLocalProviderForScore(content: @Composable () -> Unit) {
    androidx.compose.runtime.CompositionLocalProvider(
        LocalLayoutDirection provides LayoutDirection.Ltr,
        content = content
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun KoraTopBar(
    language: Language,
    isLiveSource: Boolean,
    activeDestination: NavDestination,
    onNavigateStats: () -> Unit,
    onNavigateWatch: () -> Unit
) {
    val s = KoraStrings.get(language)
    TopAppBar(
        colors = TopAppBarDefaults.topAppBarColors(
            containerColor = MaterialTheme.colorScheme.background,
            titleContentColor = MaterialTheme.colorScheme.onBackground
        ),
        title = {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(30.dp)
                        .clip(RoundedCornerShape(6.dp))
                        .background(MaterialTheme.colorScheme.primary),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "K",
                        color = MaterialTheme.colorScheme.onPrimary,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 16.sp
                    )
                }
                Text(
                    text = s.brand,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 20.sp,
                    letterSpacing = 1.sp
                )
                Surface(
                    shape = RoundedCornerShape(6.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                ) {
                    Text(
                        text = if (isLiveSource) s.liveTag else s.guestBadge,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1
                    )
                }
            }
        },
        actions = {
            if (activeDestination != NavDestination.STATS) {
                IconButton(onClick = onNavigateStats) {
                    Icon(
                        imageVector = Icons.Outlined.BarChart,
                        contentDescription = s.navStats,
                        tint = MaterialTheme.colorScheme.onBackground
                    )
                }
            }
            if (activeDestination != NavDestination.WATCH) {
                IconButton(onClick = onNavigateWatch) {
                    Icon(
                        imageVector = Icons.Outlined.LiveTv,
                        contentDescription = s.navWatch,
                        tint = MaterialTheme.colorScheme.onBackground
                    )
                }
            }
        }
    )
}

@Composable
fun KoraBottomBar(
    language: Language,
    activeDestination: NavDestination,
    onSelect: (NavDestination) -> Unit
) {
    val s = KoraStrings.get(language)
    val items = listOf(
        Triple(NavDestination.MATCHES, s.navMatches, Icons.Outlined.SportsSoccer),
        Triple(NavDestination.LIVE, s.navLive, Icons.Outlined.Sensors),
        Triple(NavDestination.STANDINGS, s.navStandings, Icons.Outlined.Leaderboard),
        Triple(NavDestination.WATCH, s.navWatch, Icons.Outlined.LiveTv),
        Triple(NavDestination.SETTINGS, s.navSettings, Icons.Outlined.Settings)
    )

    NavigationBar(
        containerColor = MaterialTheme.colorScheme.background,
        tonalElevation = 0.dp
    ) {
        items.forEach { (dest, label, icon) ->
            val selected = activeDestination == dest ||
                (dest == NavDestination.STANDINGS && activeDestination == NavDestination.STATS)
            NavigationBarItem(
                selected = selected,
                onClick = { onSelect(dest) },
                icon = {
                    Icon(
                        imageVector = icon,
                        contentDescription = label
                    )
                },
                label = {
                    Text(
                        text = label,
                        maxLines = 1,
                        softWrap = false,
                        overflow = TextOverflow.Ellipsis,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium
                    )
                },
                colors = NavigationBarItemDefaults.colors(
                    selectedIconColor = MaterialTheme.colorScheme.onPrimary,
                    selectedTextColor = MaterialTheme.colorScheme.onBackground,
                    indicatorColor = MaterialTheme.colorScheme.primary,
                    unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                    unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                )
            )
        }
    }
}
