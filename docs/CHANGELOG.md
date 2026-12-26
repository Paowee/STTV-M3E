# STTV implementation changelog

## STTV Expressive 3.0.400

- Live now starts with Front Page picks, removes duplicate streams and personalizes recommendations for signed-in viewers.
- Open Following directly from the sidebar. Hold Right to refresh, or press Back or Left to return to the sidebar.
- The sidebar keeps its icons visible when collapsed. Both layouts center the choices and move the page with the drawer.
- Smaller headers put instructions beside the title. Settings, account cards and offline channel messages have more room.
- Live previews show uptime in the upper right during playback. Ended-stream notices stay inside the thumbnail, long titles wrap and loading rings are translucent.

## STTV Expressive 3.0.385

- Live notifications now fit their content, stay inside the screen edges, and use a translucent card with a left-aligned heading.
- Back from Live Feed returns to the sidebar and restores the previous selection. The preview has rounded corners and more space for the counter.
- A smooth circular loading indicator replaces the wavy ring. Split-screen chat icons are centered and timeout notices show the duration.
- Clocks follow Android TV by default. Saved manual formats are preserved.
- STTV Expressive now uses its own Android namespace and WebView bridge. The application ID and signing key are unchanged. If a pinned shortcut stops working, add it again from the TV launcher.

## STTV Expressive 3.0.384

- Show each stream's volume and mute state with matching speaker icons in the player controls, split-screen chat headers, picture-in-picture and multistream overlays.
- Fix volume icon updates in the four-stream grid.
- Name the Back button in exit prompts and clarify which number key to press again when jumping through a VOD.

## STTV Expressive 3.0.383

- Center settings dialogs, keep focused rows visible in long menus, and clarify chat and playback instructions.
- Move the player clock and date to the top right beside playback statistics.
- Compact the multistream guide and clarify English prompts across the TV interface, player, chat and Android notifications.
- Keep end-of-stream actions clear of the live channel feed.
- Enable ping monitoring by default and honor the saved setting.
- Link to Paowee/STTV-M3E in About and credit fgl27 beside the license.

## STTV Expressive 3.0.382

- Removed the dark backgrounds from both picture-in-picture stream information rows. Text now uses the same shadow as playback statistics.

## STTV Expressive 3.0.381

- Removed the PayPal and Bitcoin panels and QR codes from About. Kept the license, source and dependency links.

## STTV Expressive 3.0.380

- Added locally bundled Google Sans Flex for the TV interface and live notifications.
- Refined player controls, chat, multi-stream selection, avatars, help, status messages and D-pad focus.
- Made the playback statistics background transparent and enabled ping monitoring by default while respecting saved preferences.
- Removed contact and mobile support sections from About and the low-latency warning popup.
- Kept the WebView bridge available across startup and resume and handled empty playback responses.
- Switched the GitHub release APK to a dedicated release signing key. The new application ID `bms.rifuni.twitch.expressive` allows installation alongside the old build. Restore settings separately.

## Initial local-first build

- Replaced the remote GitHub Pages/Firebase Hosting WebView interface with a generated APK-local interface served by `WebViewAssetLoader`.
- Added automated production JavaScript/CSS generation, local asset/font validation, minimal runtime asset packaging, GPL license inclusion, and local Android TV launcher artwork.
- Restricted the JavaScript bridge to the trusted local asset origin, preserved the existing Twitch OAuth redirect by returning its query to the local page, and changed SSL errors to fail closed.
- Replaced unconditional WebView cache/history clearing with normal caching and app-version-based cache invalidation.
- Removed Firebase Analytics/Crashlytics, Google Analytics scripts, automatic upstream interface/APK updates, obsolete updater UI/settings, and upstream APK installation code.
- Made ICMP ping monitoring opt-in and disabled by default; zero-sample latency is reported as unavailable. Removed the first-boot welcome dialog.
- Set the stable application ID to `com.rifuni.tv` and display label to `SmartTwitchTV Lite`.
- Added timestamped debug startup stages, a Windows PowerShell build script, a pinned modified Media3 checkout, and a manual-only private Actions APK artifact workflow.

## Verification summary

- Windows debug build passed; the generated artifact is `STTV-rifuni.apk` (9,569,755 bytes) and passed v1/v2 signature verification.
- The final APK reached the primary interface on an Android 14/API 34 device with a 13.186-second first-launch measurement and zero `AndroidRuntime` errors.
- Full authenticated, playback, chat, backup/sync, and optional notification regression coverage remains incomplete; see `TESTING.md` and `KNOWN_ISSUES.md`.