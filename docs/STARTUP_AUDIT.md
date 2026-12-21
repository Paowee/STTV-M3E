# Startup architecture audit

This records the baseline and the STTV changes verified against the current source tree. Runtime timing evidence is in `TESTING.md`; no performance numbers are inferred from source inspection.

## Baseline architecture

- `Constants.java` selected the GitHub Pages interface and a Firebase Hosting fallback. `LoadFromAssets` was disabled.
- `PlayerActivity.initializeWebview()` waited for network connectivity before loading the interface, used `LOAD_NO_CACHE`, and cleared WebView cache and history on initialization.
- `app/index.html` loaded Firebase and Google Analytics scripts. `Main.js` initialized Firebase/`gtag` and submitted navigation, playback, token, proxy, device, and version events. Native Firebase Analytics and Crashlytics dependencies were also configured.
- `Main.js` periodically fetched upstream version metadata. The update dialog could refresh the remote interface or download and install an upstream APK.
- Ping polling began during WebView initialization and periodically executed `ping -c 1 api.twitch.tv`.

## Startup request classification

| Class | Purpose and current handling |
| --- | --- |
| Essential Twitch authentication | OAuth validation, app-token acquisition/refresh, and account tokens remain in `AddCode.js` and the existing synchronous native HTTP bridge. No authentication timeout or sync behavior was changed. The registered upstream OAuth callback URL remains unchanged and is mapped back into the local interface after redirect. |
| Essential Twitch content | Helix/GraphQL and related Twitch content requests remain on their existing paths. Browsing, followed channels, history, categories, and search were not replaced with local data. |
| Essential playback | Twitch playback access tokens, HLS/VOD URLs, chat, and playback requests remain unchanged. Third-party playback proxies remain part of the existing optional playback settings. |
| Optional functionality | Google Drive backup, notification behavior, third-party emote providers, and Android TV launcher channels are retained. The ICMP ping monitor follows the saved preference and defaults to on as of 3.0.380. Launcher synchronization remains deferred by the existing startup delay. |
| Developer telemetry | Firebase/Google Analytics scripts, native Firebase Analytics and Crashlytics, and their reporting calls were removed. The unused event stubs and their callers were removed. Exception reporting uses Android `Log.w`. |
| Redundant/obsolete activity | Automatic upstream version checks, update timers, interface replacement, APK download/install methods, and update-only settings/dialogs were removed. Local About/version information remains. |

## Modified startup sequence

1. `PlayerActivity` creates a `WebViewAssetLoader` at `https://appassets.androidplatform.net/assets/` and loads bundled `index.html` without waiting for network connectivity.
2. The asset preparation task runs the existing production JavaScript/CSS generator and packages only the two runtime HTML pages, minified bundles, required icon fonts, referenced images, and the GPL license.
3. The app WebView bridge is available only on the trusted `appassets.androidplatform.net` asset origin. Navigation to other origins removes the bridge; the known Twitch OAuth redirect is returned to the local page with its query/fragment intact. SSL errors are always cancelled.
4. WebView uses the normal cache policy. Cache entries are cleared only when the installed `versionCode` changes; history, app data, account state, and cookies are not cleared at startup.
5. Local debug-only startup markers measure activity/native/WebView/local HTML/JavaScript/authentication/first-content/interactive stages. They log stage names and elapsed milliseconds only.

## Asset and request boundaries

- Application-owned HTML, JS, CSS, fonts, icons, splash/fallback images, and about graphics are bundled locally.
- Twitch APIs, OAuth, playback, chat, Google Drive when enabled, and third-party emote services remain remote by design.
- Early connection hints for optional emote/badge providers and remote GitHub Pages were removed; Twitch API and static CDN hints remain.
- The OAuth redirect is the intentional exception to local-only interface delivery. It is not used to retrieve the app interface.

## Current evidence and limitations

- The production-source JavaScript linter and local HTML/CSS asset-reference checks are deterministic build checks.
- `TESTING.md` records Android TV device runs and explicitly distinguishes build/static checks from account-authenticated regression testing.
- Cold/warm startup comparisons with and without VPN have not been treated as measured results unless captured in the device test record.