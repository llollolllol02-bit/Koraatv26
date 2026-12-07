# KORA — تطبيق Android الخاص بك (Kotlin & Jetpack Compose)

هذا الملف المضغوط يحتوي على مشروع Android أصلي متكامل لتطبيق **KORA** بلغة **Kotlin** وواجهة **Jetpack Compose** للاستخدام الخاص على هاتفك دون نشر عام.

## محتويات الحزمة
- `android/` — مشروع Android Studio الكامل (Gradle Kotlin DSL + Jetpack Compose + Material 3 + دعم العربية RTL والإنجليزية LTR + التشفير المحلي لمفتاح `FOOTBALL_DATA_API_KEY`).
- `.github/workflows/android-apk.yml` — مسار بناء تلقائي اختياري لتوليد ملف APK داخل مستودع GitHub خاص (**Private**).

---

## طريقة التثبيت على هاتفك Android (بدون نشر عام)

### الطريقة 1: عبر Android Studio على الكمبيوتر (الأفضل للاستخدام الخاص)
1. فك الضغط عن ملف `kora-android-project.zip`.
2. افتح برنامج **Android Studio**، واختر **Open** ثم حدد مجلد `android/`.
3. انتظر اكتمال مزامنة Gradle.
4. اختر أحد الخيارين:
   - **تثبيت مباشر عبر USB:** فعّل **خيارات المطور (Developer Options)** و**تصحيح أخطاء USB (USB Debugging)** على هاتفك، وصّله بالكمبيوتر، ثم اضغط **Run ▶**.
   - **توليد ملف APK خاص:** من القائمة اختر **Build ← Build Bundle(s) / APK(s) ← Build APK(s)**، ثم انقل الملف الناتج `android/app/build/outputs/apk/debug/app-debug.apk` إلى هاتفك وافتحه لتثبيت التطبيق (اسمح بالتثبيت من هذا المصدر عند الطلب).

### الطريقة 2: عبر سطر الأوامر (Gradle + ADB)
```bash
cd android
gradle assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

### الطريقة 3: عبر مستودع GitHub خاص (Private) بدون Android Studio
1. أنشئ مستودعاً **Private** على GitHub (خاص بك فقط).
2. ارفع مجلد `android/` ومجلد `.github/` إليه.
3. من تبويب **Actions** اختر **Build KORA Android APK** واضغط **Run workflow**.
4. بعد انتهاء البناء، نزّل ملف **`kora-android-debug-apk`** وفك الضغط عنه لتثبيت `app-debug.apk` على هاتفك.
