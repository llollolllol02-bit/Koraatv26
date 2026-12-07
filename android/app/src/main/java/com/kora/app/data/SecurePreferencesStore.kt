package com.kora.app.data

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import com.kora.app.model.BroadcastRegion
import com.kora.app.model.Language
import com.kora.app.model.ThemeMode

class SecurePreferencesStore(context: Context) {

    private val guestPrefs: SharedPreferences =
        context.getSharedPreferences(GUEST_PREFS_NAME, Context.MODE_PRIVATE)

    private val encryptedPrefs: SharedPreferences by lazy {
        val masterKey = MasterKey.Builder(context)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()

        EncryptedSharedPreferences.create(
            context,
            SECURE_PREFS_NAME,
            masterKey,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    fun getLanguage(): Language {
        val raw = guestPrefs.getString(KEY_LANGUAGE, Language.AR.name)
        return if (raw == Language.EN.name) Language.EN else Language.AR
    }

    fun setLanguage(language: Language) {
        guestPrefs.edit().putString(KEY_LANGUAGE, language.name).apply()
    }

    fun getThemeMode(): ThemeMode {
        val raw = guestPrefs.getString(KEY_THEME, ThemeMode.LIGHT.name)
        return if (raw == ThemeMode.DARK.name) ThemeMode.DARK else ThemeMode.LIGHT
    }

    fun setThemeMode(theme: ThemeMode) {
        guestPrefs.edit().putString(KEY_THEME, theme.name).apply()
    }

    fun getRegion(): BroadcastRegion {
        val raw = guestPrefs.getString(KEY_REGION, BroadcastRegion.MENA.name)
        return BroadcastRegion.entries.firstOrNull { it.name == raw } ?: BroadcastRegion.MENA
    }

    fun setRegion(region: BroadcastRegion) {
        guestPrefs.edit().putString(KEY_REGION, region.name).apply()
    }

    fun isSpoilerFree(): Boolean = guestPrefs.getBoolean(KEY_SPOILER_FREE, false)

    fun setSpoilerFree(enabled: Boolean) {
        guestPrefs.edit().putBoolean(KEY_SPOILER_FREE, enabled).apply()
    }

    fun getFavoriteTeamIds(): Set<String> {
        return guestPrefs.getStringSet(KEY_FAVORITES, DEFAULT_FAVORITES) ?: DEFAULT_FAVORITES
    }

    fun setFavoriteTeamIds(ids: Set<String>) {
        guestPrefs.edit().putStringSet(KEY_FAVORITES, ids).apply()
    }

    fun resetGuestPreferences() {
        guestPrefs.edit()
            .putString(KEY_LANGUAGE, Language.AR.name)
            .putString(KEY_THEME, ThemeMode.LIGHT.name)
            .putString(KEY_REGION, BroadcastRegion.MENA.name)
            .putBoolean(KEY_SPOILER_FREE, false)
            .putStringSet(KEY_FAVORITES, DEFAULT_FAVORITES)
            .apply()
    }

    fun getFootballApiKey(): String? {
        return encryptedPrefs.getString(KEY_FOOTBALL_API, null)?.takeIf { it.isNotBlank() }
    }

    fun saveFootballApiKey(apiKey: String) {
        encryptedPrefs.edit().putString(KEY_FOOTBALL_API, apiKey.trim()).apply()
    }

    fun clearFootballApiKey() {
        encryptedPrefs.edit().remove(KEY_FOOTBALL_API).apply()
    }

    companion object {
        private const val GUEST_PREFS_NAME = "kora_guest_prefs"
        private const val SECURE_PREFS_NAME = "kora_secure_secrets"
        private const val KEY_LANGUAGE = "language"
        private const val KEY_THEME = "theme"
        private const val KEY_REGION = "region"
        private const val KEY_SPOILER_FREE = "spoiler_free"
        private const val KEY_FAVORITES = "favorite_teams"
        private const val KEY_FOOTBALL_API = "football_data_api_key"
        private val DEFAULT_FAVORITES = setOf("rma", "liv")
    }
}
