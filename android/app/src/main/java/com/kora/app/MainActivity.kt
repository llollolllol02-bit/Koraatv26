package com.kora.app

import android.app.Application
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.kora.app.model.NavDestination
import com.kora.app.ui.components.KoraBottomBar
import com.kora.app.ui.components.KoraTopBar
import com.kora.app.ui.screens.*
import com.kora.app.ui.theme.KoraTheme
import com.kora.app.viewmodel.KoraViewModel

class KoraApplication : Application()

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            KoraApp()
        }
    }
}

@Composable
fun KoraApp(viewModel: KoraViewModel = viewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()

    KoraTheme(
        themeMode = state.themeMode,
        language = state.language
    ) {
        Scaffold(
            topBar = {
                KoraTopBar(
                    language = state.language,
                    isLiveSource = state.isLiveSource,
                    activeDestination = state.activeDestination,
                    onNavigateStats = { viewModel.navigateTo(NavDestination.STATS) },
                    onNavigateWatch = { viewModel.navigateTo(NavDestination.WATCH) }
                )
            },
            bottomBar = {
                KoraBottomBar(
                    language = state.language,
                    activeDestination = state.activeDestination,
                    onSelect = { viewModel.navigateTo(it) }
                )
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                val matchId = state.selectedMatchId
                if (matchId != null) {
                    MatchCenterScreen(
                        matchId = matchId,
                        state = state,
                        viewModel = viewModel
                    )
                } else {
                    when (state.activeDestination) {
                        NavDestination.MATCHES -> MatchesHomeScreen(state, viewModel)
                        NavDestination.LIVE -> LiveMatchesScreen(state, viewModel)
                        NavDestination.STANDINGS -> StandingsScreen(state, viewModel)
                        NavDestination.STATS -> StatsScreen(state, viewModel)
                        NavDestination.WATCH -> WatchHubScreen(state, viewModel)
                        NavDestination.SETTINGS -> SettingsScreen(state, viewModel)
                    }
                }
            }
        }
    }
}
