# Widgets & lock-screen controls

## Current status (v0.9)

Quietide is a **Capacitor Android shell + PWA**. Full home-screen widgets and Android lock-screen media controls need native modules beyond the current web layer:

| Capability | Status |
|------------|--------|
| Keep-awake while session runs | ✅ Capacitor KeepAwake |
| Background audio (web/PWA) | ⚠️ Browser-dependent; better in installed APK |
| Media session (notification controls) | 🔲 Planned — Media Session API + native bridge |
| Home-screen widget | 🔲 Requires Android App Widget + Capacitor plugin |

## Practical path

1. **Media Session API** in the web layer (title, play/pause handlers) — improves notification on many Android browsers.
2. Capacitor plugin or custom Java/Kotlin for a **simple “Start Sleep 30m” widget** that deep-links into the app.
3. Lock-screen / notification transport only after Media Session is solid.

Do not expect App Store–grade widgets until a dedicated native sprint.
