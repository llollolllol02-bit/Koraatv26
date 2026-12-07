package com.kora.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.sp
import com.kora.app.model.Language
import com.kora.app.model.ThemeMode

val KoraBlack = Color(0xFF0A0A0A)
val KoraWhite = Color(0xFFFFFFFF)
val KoraOffWhite = Color(0xFFFAFAFA)
val KoraSurfaceLight = Color(0xFFF5F5F5)
val KoraBorderLight = Color(0xFFE5E5E5)
val KoraMutedLight = Color(0xFF6B7280)

val KoraSurfaceDark = Color(0xFF141414)
val KoraSurfaceAltDark = Color(0xFF1C1C1C)
val KoraBorderDark = Color(0xFF262626)
val KoraMutedDark = Color(0xFFA3A3A3)

private val KoraLightColorScheme = lightColorScheme(
    primary = KoraBlack,
    onPrimary = KoraWhite,
    secondary = Color(0xFF262626),
    onSecondary = KoraWhite,
    background = KoraWhite,
    onBackground = KoraBlack,
    surface = KoraWhite,
    onSurface = KoraBlack,
    surfaceVariant = KoraSurfaceLight,
    onSurfaceVariant = KoraMutedLight,
    outline = KoraBorderLight,
    outlineVariant = Color(0xFFD4D4D4),
    error = Color(0xFFB91C1C),
    onError = KoraWhite
)

private val KoraDarkColorScheme = darkColorScheme(
    primary = KoraWhite,
    onPrimary = KoraBlack,
    secondary = Color(0xFFE5E5E5),
    onSecondary = KoraBlack,
    background = KoraBlack,
    onBackground = KoraOffWhite,
    surface = KoraSurfaceDark,
    onSurface = KoraOffWhite,
    surfaceVariant = KoraSurfaceAltDark,
    onSurfaceVariant = KoraMutedDark,
    outline = KoraBorderDark,
    outlineVariant = Color(0xFF404040),
    error = Color(0xFFEF4444),
    onError = KoraBlack
)

private val KoraTypography = Typography(
    headlineSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 22.sp,
        lineHeight = 28.sp
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 16.sp,
        lineHeight = 22.sp
    ),
    titleSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    bodySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 16.sp
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.SemiBold,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        fontFeatureSettings = "tnum"
    ),
    labelSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 14.sp
    )
)

@Composable
fun KoraTheme(
    themeMode: ThemeMode,
    language: Language,
    content: @Composable () -> Unit
) {
    val colorScheme = if (themeMode == ThemeMode.DARK) KoraDarkColorScheme else KoraLightColorScheme
    val layoutDirection = if (language == Language.AR) LayoutDirection.Rtl else LayoutDirection.Ltr

    CompositionLocalProvider(LocalLayoutDirection provides layoutDirection) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = KoraTypography,
            content = content
        )
    }
}
