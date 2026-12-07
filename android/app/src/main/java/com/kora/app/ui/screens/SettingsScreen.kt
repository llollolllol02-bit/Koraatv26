package com.kora.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import com.kora.app.data.DemoFootballRepository
import com.kora.app.i18n.KoraStrings
import com.kora.app.model.*
import com.kora.app.ui.components.ClubCrestBadge
import com.kora.app.viewmodel.KoraUiState
import com.kora.app.viewmodel.KoraViewModel

@Composable
fun SettingsScreen(
    state: KoraUiState,
    viewModel: KoraViewModel
) {
    val s = KoraStrings.get(state.language)
    var apiKeyDraft by remember { mutableStateOf("") }
    var resetShown by remember { mutableStateOf(false) }

    val featuredClubs = listOf("ars", "liv", "mci", "che", "rma", "bar", "atm", "int", "acm", "juv", "nap", "bay", "lev", "bvb", "psg", "mar")

    LaunchedEffect(state.apiState.keySavedSuccess) {
        if (state.apiState.keySavedSuccess) {
            apiKeyDraft = ""
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = s.guestBadge,
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Text(
                    text = s.settingsTitle,
                    style = MaterialTheme.typography.headlineSmall,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = s.settingsSubtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        // Language & Visual Theme Card
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    // Language
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(text = s.languageSection, style = MaterialTheme.typography.titleMedium)
                        Text(text = s.languageDesc, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        SegmentedPair(
                            leftLabel = "العربية",
                            rightLabel = "English",
                            leftSelected = state.language == Language.AR,
                            onSelectLeft = { viewModel.setLanguage(Language.AR) },
                            onSelectRight = { viewModel.setLanguage(Language.EN) }
                        )
                    }

                    HorizontalDivider(color = MaterialTheme.colorScheme.outline)

                    // Monochrome Theme
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(text = s.themeSection, style = MaterialTheme.typography.titleMedium)
                        Text(text = s.themeDesc, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        SegmentedPair(
                            leftLabel = s.themeLight,
                            rightLabel = s.themeDark,
                            leftSelected = state.themeMode == ThemeMode.LIGHT,
                            onSelectLeft = { viewModel.setThemeMode(ThemeMode.LIGHT) },
                            onSelectRight = { viewModel.setThemeMode(ThemeMode.DARK) }
                        )
                    }

                    HorizontalDivider(color = MaterialTheme.colorScheme.outline)

                    // Spoiler-Free Toggle (LTR-safe switch)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text(text = s.spoilerSection, style = MaterialTheme.typography.titleMedium)
                            Text(text = s.spoilerDesc, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                            Switch(
                                checked = state.spoilerFree,
                                onCheckedChange = { viewModel.setSpoilerFree(it) }
                            )
                        }
                    }
                }
            }
        }

        // Preferred Broadcast Region
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(text = s.regionSection, style = MaterialTheme.typography.titleMedium)
                    Text(text = s.regionDesc, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)

                    BroadcastRegion.entries.forEach { reg ->
                        val active = state.region == reg
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .clickable { viewModel.setRegion(reg) },
                            shape = RoundedCornerShape(10.dp),
                            color = if (active) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, if (active) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline)
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = KoraStrings.regionLabel(state.language, reg),
                                    color = if (active) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onBackground,
                                    style = MaterialTheme.typography.titleSmall
                                )
                                if (active) {
                                    Icon(
                                        imageVector = Icons.Outlined.Check,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.onPrimary,
                                        modifier = Modifier.size(18.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // Real Football Data API Configuration (FOOTBALL_DATA_API_KEY)
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(text = s.apiStatusSection, style = MaterialTheme.typography.titleMedium)
                            Text(
                                text = if (state.apiState.connected) s.apiConnectedDesc else s.apiDemoDesc,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Spacer(modifier = Modifier.width(8.dp))
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                imageVector = if (state.apiState.connected) Icons.Outlined.CheckCircle else Icons.Outlined.Cancel,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.onBackground,
                                modifier = Modifier.size(18.dp)
                            )
                            Text(
                                text = if (state.apiState.connected) s.apiConnectedLabel else s.apiDisconnectedLabel,
                                style = MaterialTheme.typography.titleSmall
                            )
                        }
                    }

                    Text(
                        text = s.apiKeyLabel,
                        fontFamily = FontFamily.Monospace,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                        OutlinedTextField(
                            value = apiKeyDraft,
                            onValueChange = { apiKeyDraft = it },
                            placeholder = { Text(text = s.apiKeyPlaceholder, style = MaterialTheme.typography.bodySmall) },
                            leadingIcon = { Icon(Icons.Outlined.Key, contentDescription = null) },
                            visualTransformation = PasswordVisualTransformation(),
                            singleLine = true,
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }

                    Button(
                        onClick = { viewModel.saveAndTestApiKey(apiKeyDraft) },
                        enabled = !state.apiState.isTesting,
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 46.dp)
                    ) {
                        Text(
                            text = if (state.apiState.isTesting) s.apiKeyTesting else s.apiKeySaveTest,
                            fontWeight = FontWeight.SemiBold
                        )
                    }

                    if (state.apiState.connected) {
                        OutlinedButton(
                            onClick = { viewModel.disconnectApiKey() },
                            enabled = !state.apiState.isTesting,
                            shape = RoundedCornerShape(10.dp),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(text = s.apiKeyDisconnect)
                        }
                    }

                    Text(
                        text = s.apiKeyPrivacyNote,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    val feedbackText = when {
                        state.apiState.keySavedSuccess -> s.apiKeySuccess
                        state.apiState.disconnectedNotice -> s.apiKeyDisconnectedMsg
                        state.apiState.error == ApiKeyTestError.INVALID_FORMAT -> s.apiKeyErrFormat
                        state.apiState.error == ApiKeyTestError.INVALID_KEY -> s.apiKeyErrInvalid
                        state.apiState.error == ApiKeyTestError.RATE_LIMITED -> s.apiKeyErrRateLimit
                        state.apiState.error == ApiKeyTestError.UPSTREAM_ERROR -> s.apiKeyErrUpstream
                        else -> null
                    }

                    if (feedbackText != null) {
                        val isError = state.apiState.error != ApiKeyTestError.NONE
                        Text(
                            text = feedbackText,
                            style = MaterialTheme.typography.bodySmall,
                            fontWeight = FontWeight.SemiBold,
                            color = if (isError) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onBackground
                        )
                    }
                }
            }
        }

        // Favorite Clubs Grid
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(text = s.favoritesSection, style = MaterialTheme.typography.titleMedium)
                    Text(text = s.favoritesDesc, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)

                    featuredClubs.chunked(2).forEach { pair ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            pair.forEach { clubId ->
                                val club = DemoFootballRepository.TEAMS[clubId]
                                if (club != null) {
                                    val active = clubId in state.favoriteTeamIds
                                    Surface(
                                        modifier = Modifier
                                            .weight(1f)
                                            .heightIn(min = 44.dp)
                                            .clip(RoundedCornerShape(10.dp))
                                            .clickable { viewModel.toggleFavoriteTeam(clubId) },
                                        shape = RoundedCornerShape(10.dp),
                                        color = if (active) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface,
                                        border = BorderStroke(1.dp, if (active) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline)
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                                        ) {
                                            ClubCrestBadge(code = club.code, inverted = active, sizeDp = 24)
                                            Text(
                                                text = if (state.language == Language.AR) club.shortAr else club.shortEn,
                                                style = MaterialTheme.typography.bodySmall,
                                                fontWeight = FontWeight.SemiBold,
                                                color = if (active) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onBackground,
                                                maxLines = 1
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Reset Guest Preferences
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = s.guestBannerDesc,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    OutlinedButton(
                        onClick = {
                            viewModel.resetGuestPreferences()
                            resetShown = true
                        },
                        shape = RoundedCornerShape(10.dp),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
                    ) {
                        Icon(Icons.Outlined.RestartAlt, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(text = s.resetGuestData)
                    }
                    if (resetShown) {
                        Text(
                            text = s.resetDone,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SegmentedPair(
    leftLabel: String,
    rightLabel: String,
    leftSelected: Boolean,
    onSelectLeft: () -> Unit,
    onSelectRight: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant)
            .padding(4.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        listOf(
            Triple(leftLabel, leftSelected, onSelectLeft),
            Triple(rightLabel, !leftSelected, onSelectRight)
        ).forEach { (label, selected, onClick) ->
            Surface(
                modifier = Modifier
                    .weight(1f)
                    .heightIn(min = 40.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .clickable(onClick = onClick),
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
