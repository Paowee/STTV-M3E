# STTV Expressive maintenance guide

Read this file before editing. Keep lasting engineering decisions here and implementation details in the linked project docs. Keep [handoff.md](handoff.md) as the concise migration brief. Keep private device details and session transcripts out of the repository.

## 2026 hybrid freeze and Phase 4

Phases 1–3 are complete. Preserve the hybrid release at `2026-frozen` on main. Do not debloat, refactor or edit the legacy WebView, HTML or JavaScript. Start Phase 4 from that tag on a separate `compose-rewrite` branch. Do not merge back or publish without an explicit request.

Follow [handoff.md](handoff.md) for the native Kotlin, Compose for TV and Media3 target. Use the hybrid build as a behavioral reference. Preserve the custom purple palette, Google Sans Flex, compact single-line headers, D-pad shortcuts and preview focus behavior. Avoid generic Material defaults. The hybrid architecture and build directions below document the frozen reference.

## Scope and identity

STTV Expressive is Paowee’s independent Android TV and Google TV derivative of SmartTwitchTV. The redesign is in maintenance. Prefer focused fixes, measured performance improvements and regression tests. Preserve other contributors’ unfinished work.

- Work only in [Paowee/STTV-M3E](https://github.com/Paowee/STTV-M3E). Verify the working tree, branch and push URL first. The original SmartTwitchTV repository and the modified Media3 upstream are read-only references. Never push, file issues or open pull requests there on the owner’s behalf.
- Keep the app label **STTV Expressive**, application ID and Java namespace `bms.rifuni.twitch.expressive`. Preserve signing continuity, launcher artwork, adaptive icon safe area, TV banner, intent filters and existing user data. Keep debug resources from overriding the current branding.
- Do not change repository visibility, access, distribution channels or signing configuration without explicit authorization. Keep private keys, tokens, OAuth codes, account identifiers, raw device logs, IDE state and local paths out of commits and build output.
- Preserve upstream copyright and GPL-3.0 notices. Keep the fork link and original attribution in About. Record modifications accurately. Maintain [artwork credits](ATTRIBUTION.md), [third-party notices](THIRD_PARTY_NOTICES.md) and the bundled **About → Open-source licenses** view. Preserve the README’s contributor disclosure. Follow [SECURITY.md](SECURITY.md) for private reporting.

## Architecture and startup

| Area | Start here |
| --- | --- |
| Local WebView, lifecycle and D-pad events | `app/index.html`, `app/general/resize.js`, `app/specific/Main.js`, `OSInterface.js` |
| Screens, feeds and navigation | `app/specific/Screens.js`, `ScreensObj.js`, `Sidepannel.js`, `UserLiveFeed*.js` |
| Player and chat | `app/specific/Play*.js`, `ChatLive*.js` |
| Theme, settings and translations | `app/styles/sttv-m3e.css`, `app/specific/Settings.js`, `app/languages/` |
| Android player, bridge, notifications and updates | `apk/app/src/main/java/bms/rifuni/twitch/expressive/`, `apk/app/src/main/res/` |
| Web packaging and Media3 | `release/scripts/maker.js`, `apk/prepare-web-assets.js`, `apk/prepare-media.js`, `apk/media.commit` |

- Load the interface from packaged assets through the existing WebView asset loader. Preserve a transparent WebView over native Media3. Edit source first and regenerate tracked bundles with the project tools. Never patch minified output by hand or substitute a remote interface.
- Keep the first usable screen independent of optional sync, update checks and background workers. Preserve cache behavior, bounded retries, local fallbacks and the modified Media3 pin. Avoid duplicate listeners, polling loops, broad prefetching and new runtime frameworks.
- Android can report a zero-sized viewport during fullscreen restore. Preserve a valid layout or seed it from the display, then remeasure on a valid frame or resize. Never write zero dimensions or a zero font size. A working video with invisible controls can be a layout fault even when the WebView receives keys.
- Keep activity, WebView, player, callback and thread cleanup paired with initialization. Test a quick reopen after holding Back with automatic playback restoration enabled. Verify visible controls and an actual exit, beyond checking focus or audio.
- Before deleting assets or code, check dynamic IDs, native bridge calls, translations, release scripts, Gradle inputs, tests and documentation. Avoid unrelated formatting, dependency upgrades and generated file churn.

## Accounts, data and network boundaries

- Preserve synchronous Twitch OAuth validation, token acquisition and refresh. Trace `AddCode_AppTokenCheck`, `AddCode_AppTokenCheckReady`, `AddCode_AppToken`, `AddUser.js` and the native HTTP bridge before touching them. Do not defer, parallelize or bypass required authentication for startup speed.
- Preserve account switching, follows, Twitch watching history, local history, VOD positions and opt-in Google Drive backup and restore. Keep credentials scoped to the intended service and account. Do not log sensitive URLs, headers, payloads or private chat.
- Keep Twitch blocking bidirectional and account-scoped. Confirm writes before changing the cache. Ignore stale callbacks, retain local blocking when authorization is missing, and keep blocked-channel avatars tied to user IDs. Never perform real account writes for a test without permission.
- Keep developer analytics, crash reporting, upstream remote updates and removed advertising dependencies out. Preserve optional chat providers, user-controlled sync and the default-on Ping to Twitch setting with its off switch. Respect disabled features and avoid unnecessary work on idle screens.
- Review [ad research](docs/M3E_AD_RESEARCH.md) before any ad-related work. Keep research separate from implementation. Do not import browser workarounds, forward authentication, add proxies or change playback requests based on speculative or unverified bypasses. Do not automate channel-point claims or simulate viewing activity.
- Consult the [network inventory](docs/NETWORK_ENDPOINTS.md), [startup audit](docs/STARTUP_AUDIT.md) and [dependencies](docs/DEPENDENCIES.md) when changing those areas.

## TV experience to preserve

- Use the existing Material 3 Expressive tokens, local Google Sans Flex, dark tonal surfaces, mint accents, readable contrast and remote-first spacing. Distinguish selection, focus, press and disabled states. Keep animations optional and lightweight. Avoid full-screen blur, unnecessary shadows and expensive per-frame layout.
- Every action must work with a D-pad. Restore focus after dismissing a modal or returning from a stream. Keep floating dialogs inside TV safe margins. Respect large prompt text, reduced motion and the system clock format by default. Use concise sentence case and name Back explicitly in repeat-press prompts.
- Default to **Live** with signed-in recommendations integrated into the feed. Honor explicit startup preferences and playback restoration. Preserve hybrid ranking from discovery, follows, history and language. Keep blocked channels filtered. Left or Back from Following returns to the sidebar. Hold Right to refresh Following.
- Keep grid cards aligned and titles limited to two lines. Resolve language from matching stream and broadcaster metadata, including broadcast settings when needed. Preserve badges across grid, drawer, preview and player updates. Use local SVGs, bracketed alternative text and text pills for unknown codes and Arabic. Document modified artwork and licenses when adding icons.
- Preserve live, VOD and clip playback, seeking, quality, codecs, latency, chat, audio, multistream and picture-in-picture. Keep video corners square in floating PiP, size bounded and inset from the edge. In 50/50 mode, separate channel headers, chat counts and messages. Keep viewer counts mint and the player clock neutral.
- OK toggles the selected channel’s audio. Show only Enabled or Disabled. Up and Down adjust volume. Keep level icons synchronized in the player and split chat. End-of-stream actions must clear the live channel row.
- Keep chat readable over bright video, with adjustable opacity and a separate full-transparency option. The top-right size badge starts hidden, clears after one second and leaves no empty background. Preserve message deletion, timeout duration and ban handling.
- Settings use persisted one-based choices and zero-based runtime indices. Preserve old values when extending an option. Update language declarations, supported translations, defaults, bridge methods and tests together.

## Live alerts

The foreground card and optional background overlay share the adaptive layout, rounded avatar, soft shadow and fade. Match the outer blur bounds to the card to avoid a bright gap. Use one continuous timer including both fades. Live durations are 5, 7, 10, 15, 20, 25 and 30 seconds, defaulting to 7. Do not loop Android toasts to extend their lifetime.

Background notifications default to Disabled. Existing enabled preferences select Android. STTV overlay is opt-in. Request display-over-other-apps access only after an explicit selection, never on launch or restore. Fall back to Android alerts if access is unavailable. Keep overlay windows non-focusable and non-touchable, remove them on service shutdown and respect screen and account state. Android controls native toast timing.

## Changelogs

With each functional or visual change, update both the Unreleased section in `docs/CHANGELOG.md` and the in-app changelog in `app/general/version.js`. Keep the in-app list cumulative for the current round of work, grouped by feature and written for TV users. Retain previous release history in the repository changelog. Describe implemented behavior accurately and keep planned work out of release notes.

## Build and verification

Use JDK 17, Node.js 18 or later, Android SDK Platform 35 and Build Tools 35.0.0. Keep minimum SDK 21 unless a compatibility change is authorized. Android 10 is already in range. See [BUILD.md](docs/BUILD.md) and [TESTING.md](docs/TESTING.md).

Run relevant checks from the repository root. The PowerShell build script installs locked dependencies, prepares Media3, generates web assets and verifies the debug APK.

```powershell
.\apk\build.ps1
node --test tests/*.test.cjs
node release/scripts/maker.js jsh
```

- The packaged debug output is `apk/app/build/outputs/sttv-m3e/STTV-M3E.apk`. For an already prepared Android tree, use `.\apk\gradlew.bat -p apk :app:assembleDebug` with the configured Media3 path. Check the newly built artifact and its contents before installation.
- Add focused regression tests for changed behavior. Test affected TV paths using the device the owner designates. Verify package, version and signing compatibility before an in-place update. Never uninstall, clear data or grant special permissions without authorization. Restore temporary test settings. Avoid interrupting unrelated playback.
- For visual work, check actual TV layouts, remote input, long labels and bright backgrounds. Protected video can be absent from captures. Distinguish automated checks, device observations and owner feedback. Report untested paths, build failures and material size changes honestly.

## Publishing

Use signed commits on main. If local signing is unavailable, use GitHub’s createCommitOnBranch with an expected head SHA and the reviewed changes. Never rely on a branch-rule bypass. Confirm GitHub marks the commit as verified and that the successful Actions run and release tag resolve to that SHA. APK signature validation is a separate check.

- Push only on request. Review staged files and confirm author and destination. Do not include local experiments, signing files or unrelated work. Use a descriptive subject and a user-facing commit body for release notes.
- [GitHub Actions](.github/workflows/build-apk.yml) runs code checks before building. A qualifying main push can publish a signed stable release. Only README and screenshot-only changes are currently excluded by the path filters. Do not assume all Markdown changes skip the build.
- Let the workflow allocate the version, verify identity, certificate and assets, sign with encrypted secrets, and publish the APK and SHA-256 file. Preserve commit links, feature notes and build provenance. Never claim GitHub verification manually or publish a test backport as a release.
- Keep the in-app updater tied to this fork’s stable releases. Preserve package, version and signer checks and Android’s installation consent. Do not install a debug build over a release with a different signing key.
- Verify the actual workflow result and release assets before announcing publication. If checks fail, report the failed step and avoid retry loops.
