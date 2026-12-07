package com.kora.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.OpenInNew
import androidx.compose.material.icons.outlined.VerifiedUser
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.kora.app.data.DemoFootballRepository
import com.kora.app.i18n.KoraStrings
import com.kora.app.model.BroadcastRegion
import com.kora.app.model.Language
import com.kora.app.ui.components.FilterTabButton
import com.kora.app.viewmodel.KoraUiState
import com.kora.app.viewmodel.KoraViewModel

@Composable
fun WatchHubScreen(
    state: KoraUiState,
    viewModel: KoraViewModel
) {
    val s = KoraStrings.get(state.language)
    val context = LocalContext.current
    val channels = DemoFootballRepository.LICENSED_CHANNELS.filter { ch ->
        state.watchRegionFilter == null || ch.region == state.watchRegionFilter
    }
    val leaguesMap = DemoFootballRepository.LEAGUES.associateBy { it.id }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        imageVector = Icons.Outlined.VerifiedUser,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                        tint = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = s.licensedBadge,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Text(
                    text = s.watchTitle,
                    style = MaterialTheme.typography.headlineSmall,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = s.watchSubtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        // Broadcast Region Filter
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FilterTabButton(
                    label = s.allRegions,
                    selected = state.watchRegionFilter == null,
                    onClick = { viewModel.setWatchRegionFilter(null) }
                )
                BroadcastRegion.entries.forEach { reg ->
                    FilterTabButton(
                        label = KoraStrings.regionLabel(state.language, reg),
                        selected = state.watchRegionFilter == reg,
                        onClick = { viewModel.setWatchRegionFilter(reg) }
                    )
                }
            }
        }

        item {
            Text(
                text = s.channelDirectoryTitle,
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.onBackground,
                modifier = Modifier.padding(top = 4.dp)
            )
        }

        items(channels, key = { it.id }) { channel ->
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = if (state.language == Language.AR) channel.channelNameAr else channel.channelNameEn,
                                style = MaterialTheme.typography.titleMedium,
                                color = MaterialTheme.colorScheme.onBackground
                            )
                            Text(
                                text = if (state.language == Language.AR) channel.licenseTypeAr else channel.licenseTypeEn,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Surface(
                            shape = RoundedCornerShape(6.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant
                        ) {
                            Text(
                                text = channel.quality,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }

                    Text(
                        text = if (state.language == Language.AR) channel.currentProgramAr else channel.currentProgramEn,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onBackground
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        val compNames = channel.leagues.mapNotNull { id ->
                            leaguesMap[id]?.let { if (state.language == Language.AR) it.nameAr else it.nameEn }
                        }.take(3).joinToString(" · ")

                        Text(
                            text = "${s.commentaryLabel}: ${if (state.language == Language.AR) channel.commentaryAr else channel.commentaryEn}\n$compNames",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.weight(1f)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Button(
                            onClick = { viewModel.openOfficialBroadcasterUrl(context, channel.officialUrl) },
                            shape = RoundedCornerShape(8.dp)
                        ) {
                            Text(text = s.launchOfficialProvider, maxLines = 1)
                            Spacer(modifier = Modifier.width(6.dp))
                            Icon(Icons.Outlined.OpenInNew, contentDescription = null, modifier = Modifier.size(14.dp))
                        }
                    }
                }
            }
        }
    }
}
