# STTV implementation changelog

## Unreleased

### About and browsing fixes after the WebView freeze

- Grouped version, device and uptime details in the native About dialog. Separated the credits, links and sign-off with room to scroll.

- Restored channel names beside duration and preview timers in Videos and Clips.
- Matched Live, Video and Clip History to their browsing grids, including avatars, language and progress. Reserved a line for the watched date and resume time and hid live badges on archived recordings.
- Centered History and Blocked actions above the grid and separated the section headings. Empty lists show a relevant icon, hide unavailable thumbnail options and keep D-pad focus on the actions.

### 3.0.405 · Final WebView UI update

Version 3.0.405 is the last build in the WebView interface improvement series. The WebView build is frozen at this version. Future UI work will focus on native Android TV screens.

- Added a personal sign-off below the existing About credits.
- Removed User Games and its nested stream list from the player feed. Remote and pointer navigation share the same tab order, preserving regular Games and saved VOD positions.

- Videos and Clips reuse Live captions with creator avatars, elapsed time, duration, language and watched progress. Avatar batches now update repeated creators without overwriting clip offsets or video language.
- The active grid releases the spinner independently of sidebar or dialog focus. Clips handles missing games, nodes and language metadata.
- Thumbnail-size previews use measured height and width on start and restore, with an inset and rounded top corners. The larger preview option remains available.
- Account pairing, Google Drive setup, mature content entry, multistream replacement and end-of-playback choices use Android dialogs. Directional navigation cancels the end timer. Dialog focus transitions follow the animation preference.
- Refreshed player and navigation glyphs, directional hints and in-app release notes. Debug builds disable automatic and manual updates without changing release checks.

- Android dialogs now cover history options and deletion, time ranges, video sorting, custom thumbnail colors and video resume.
- Following shows remote key symbols. The in-app changelog highlights current changes, and license references appear after the credits.

- Across browsing grids, hold Up to refresh or hold OK for native Android thumbnail options. Tap OK to open the selection. Left opens the sidebar at the first column.
- The native User Menu brings together Following channels, My Channel, History and Blocked. Select your profile to manage accounts. Back from View Channel returns directly to the previous page.
- Settings, About, Controls and Exit use remote-friendly Android dialogs. Language flags now uses translated Yes and No labels.
- Live, Following and channel cards fetch missing profile pictures in batches. Stream metadata updates preserve existing avatars.
- Returning from Following with Left keeps the sidebar open. Live previews retain their live and viewer badges, and the clock uses Google Sans Flex.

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