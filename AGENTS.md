# STTV — Agent Instructions

## 1. Project identity

- Project name: STTV
- Application display name: SmartTwitchTV Lite
- Android application ID: `com.rifuni.tv.testing`
- Private repository: https://github.com/Paowee/STTV
- Upstream repository: https://github.com/fgl27/SmartTwitchTV
- Upstream Media3 dependency: https://github.com/fgl27/media
- Target platform: Android TV / Google TV
- Development environment: Windows, Visual Studio Code
- Distribution: Private, personal use only

This repository is an independently maintained private derivative of SmartTwitchTV.

The primary purpose of this project is to eliminate unnecessary startup delays, developer-side telemetry, remote interface dependencies and redundant background network activity while preserving the application's original Twitch functionality.

The original application experiences excessively slow startup on my normal internet connection but initializes significantly faster when connected through a VPN.

Storage optimization is a secondary objective. Startup performance, reliability, privacy and functionality take precedence.

## 2. Permanent repository privacy rules

These requirements are mandatory and apply to all agents, automated workflows and future development sessions.

- This repository must remain private.
- Never change repository visibility to public.
- Never create a public mirror.
- Never use GitHub's official Fork functionality.
- Never submit pull requests, issues or discussions to the upstream repository.
- Never push modifications to the upstream repository.
- Never enable GitHub Pages.
- Never invite collaborators without explicit authorization.
- Never publicly distribute source code, APKs, build logs or release artifacts.
- Never publish APKs to the Google Play Store or other distribution platforms.
- Never commit authentication tokens, private keys, signing credentials or personal account information.
- Preserve upstream GPL licensing and copyright notices.
- Preserve the existing Git history.
- Do not rewrite repository history unless explicitly authorized.

Expected Git remotes:

- `origin`: https://github.com/Paowee/STTV.git
- `upstream`: https://github.com/fgl27/SmartTwitchTV.git

Verify the destination repository's private visibility before performing remote publication operations.

If repository privacy cannot be verified, continue working locally and do not push changes.

Do not alter README.md unless explicitly instructed. It is reserved for the repository owner's personal statement.

Maintain this AGENTS.md file as the authoritative engineering instruction document.

## 3. Core functionality preservation

The following functionality must remain operational:

- Twitch account authentication.
- Synchronous Twitch OAuth validation.
- Twitch token acquisition and refresh.
- Twitch account management and switching.
- Authenticated viewing behavior.
- Twitch-side watching history.
- Local watching and playback history.
- Followed channels.
- Categories and browsing.
- Live streams.
- VODs.
- Clips.
- Twitch chat.
- Existing third-party emote providers.
- Search functionality.
- Multistream playback.
- Picture-in-picture playback.
- Video quality selection.
- Playback latency controls.
- Hardware-accelerated video decoding.
- Android TV remote-control navigation.
- Existing playback-related settings.
- Existing accessibility functionality.

Do not sacrifice existing core functionality merely to reduce application size or code complexity.

When an optimization introduces significant regression risks, preserve the original behavior and document the limitation.

## 4. Mandatory Twitch authentication protection

Twitch authentication already works correctly on my internet connection.

It is not a target of the debloating project.

Preserve the existing synchronous authentication behavior, including:

- `AddCode_AppTokenCheck()`
- `AddCode_AppTokenCheckReady()`
- `AddCode_AppToken()`
- Native synchronous HTTP bridge methods.
- Twitch OAuth validation.
- Twitch token refresh.
- Authenticated playback behavior.

Relevant source files include:

- `app/specific/AddCode.js`
- `app/specific/AddUser.js`
- `app/specific/OSInterface.js`
- `apk/app/src/main/java/com/fgl27/twitch/PlayerActivity.java`
- `apk/app/src/main/java/com/fgl27/twitch/Tools.java`

Do not convert synchronous Twitch authentication into asynchronous authentication.

Do not globally reduce HTTP timeouts in a manner that affects authentication.

Do not interfere with Twitch-side viewing activity or authenticated playback requests.

Developer-side analytics and Twitch-side authenticated viewing activity are separate concepts.

Remove developer-side telemetry while preserving Twitch-side watching history and legitimate Twitch network requests.

## 5. Initial architecture audit

Before implementing substantial changes, inspect the current source revision and document the startup architecture.

Pay particular attention to:

- `apk/app/src/main/java/com/fgl27/twitch/Constants.java`
- `apk/app/src/main/java/com/fgl27/twitch/PlayerActivity.java`
- `apk/app/src/main/java/com/fgl27/twitch/Tools.java`
- `apk/app/src/main/AndroidManifest.xml`
- `apk/app/build.gradle`
- `apk/build.gradle`
- `app/index.html`
- `app/specific/Main.js`
- `app/specific/AddCode.js`
- `app/specific/AddUser.js`
- `app/specific/OSInterface.js`
- `app/specific/BackupSync.js`
- `app/specific/BackupSyncRestore.js`
- `app/specific/ScreensObj.js`
- `release/index.html`
- `release/scripts/up_assets.sh`
- Existing release-generation scripts.
- Existing GitHub Actions workflows.

Classify all startup network requests according to their purpose:

1. Essential Twitch authentication.
2. Essential Twitch content retrieval.
3. Essential playback.
4. Optional functionality.
5. Developer-side telemetry.
6. Redundant or obsolete activity.

Preserve categories 1–3.

Optimize category 4.

Remove categories 5–6 where their purpose has been verified.

Do not treat preliminary audit findings as absolute facts. Confirm them against the current repository revision.

## 6. Local WebView interface

Priority: Critical.

The upstream application normally retrieves its own WebView interface from GitHub Pages, with Firebase Hosting as a fallback.

The preliminary audit identified the following implementation in Constants.java:

```java
private static final boolean LoadFromAssets = false;

static final String PageUrl = LoadFromAssets
    ? "file:///android_asset/app/index.html"
    : "https://fgl27.github.io/SmartTwitchTV/release/index.html";
```

This architecture introduces unnecessary external network dependencies during startup.

Replace it with a self-contained local interface.

Requirements:

- Bundle essential HTML, JavaScript, CSS, fonts, icons and static assets inside the APK.
- Load the application's primary interface locally.
- Eliminate normal runtime dependence on GitHub Pages.
- Eliminate normal runtime dependence on Firebase Hosting.
- Preserve the native JavaScript-to-Android bridge.
- Preserve Twitch authentication compatibility.
- Preserve OAuth redirect compatibility.
- Preserve settings persistence and local storage.
- Resolve necessary relative asset paths.
- Replace remotely hosted application-owned static assets with local equivalents.
- Provide local fallback images.
- Automate the asset packaging process.

The upstream developer already provides a local asset testing mechanism:

https://github.com/fgl27/SmartTwitchTV/blob/master/release/scripts/up_assets.sh

Adapt this mechanism where appropriate.

Prefer secure local asset serving through WebViewAssetLoader where compatible.

Account for the fact that the upstream JavaScript may detect local asset loading through URL-based conditions.

Ensure that the appropriate JavaScript bridge initialization still occurs when using an alternative local URL scheme.

Do not break OAuth registration or redirect behavior by indiscriminately replacing every upstream URL.

Do not introduce a replacement remote hosting service.

Do not weaken TLS certificate validation.

Do not expose the native JavaScript bridge to arbitrary untrusted web origins.

Audit and correct unsafe WebView certificate-error handling where encountered.

## 7. Runtime asset optimization

Do not blindly package the entire upstream release directory.

Preliminary repository measurements:

- Original APK: approximately 4.16 MB.
- Raw application source directory: approximately 2.50 MB.
- Complete release directory: approximately 53.34 MB.
- Minified main JavaScript bundle: approximately 0.95 MB before APK compression.

The complete release directory contains substantial non-runtime material.

Exclude unnecessary:

- GIMP `.xcf` project files.
- Promotional graphics.
- Store listing assets.
- Unused application icon variants.
- Temporary files.
- Development tools.
- Build scripts.
- Duplicate uncompressed JavaScript.
- Testing-only resources.
- Development certificates and keys.
- Other assets not referenced by the runtime.

Preserve:

- Required language resources.
- Required fonts.
- Required icons.
- Essential application graphics.
- Fallback images.
- License notices and attribution.
- All functional runtime resources.

Prefer minified production assets where practical.

Ensure generated production assets correspond to the modified source.

A final APK of approximately 4–5 MB is desirable but not mandatory.

Do not sacrifice functionality or introduce fragility to meet an arbitrary size target.

## 8. WebView caching

Priority: High.

The preliminary audit identified the following startup behavior in PlayerActivity.java:

```java
websettings.setCacheMode(WebSettings.LOAD_NO_CACHE);

mWebView.clearCache(true);
mWebView.clearHistory();
```

Remove unnecessary unconditional cache invalidation.

Implement an appropriate caching strategy that:

- Allows reusable resources to remain cached.
- Improves subsequent startup times.
- Does not retain expired authentication data improperly.
- Does not interfere with Twitch playback.
- Does not introduce stale application resources following an APK update.

Where useful, retain manual cache clearing as a troubleshooting option.

Do not automatically clear application data, account information or authentication storage.

## 9. Developer-side telemetry removal

Priority: Critical.

Completely remove unnecessary developer-side analytics, tracking and crash-reporting infrastructure.

Target both native Android and JavaScript implementations.

Remove:

- Firebase Analytics.
- Firebase Crashlytics.
- Google Analytics.
- Google Tag Manager.
- Automatic crash-report submission.
- Developer-side device information reporting.
- Developer-side stream viewing analytics.
- Developer-side game viewing analytics.
- Screen navigation telemetry.
- Application version telemetry.
- Proxy-related telemetry.
- Developer-side authentication event analytics.
- Associated Google Services and Firebase build dependencies.

Remove the following externally hosted scripts from source and generated production HTML:

```html
<script src="https://www.gstatic.com/firebasejs/8.9.1/firebase-app.js" defer></script>
<script src="https://www.gstatic.com/firebasejs/8.9.1/firebase-analytics.js" defer></script>
<script src="https://www.googletagmanager.com/gtag/js" defer></script>
```

These external deferred scripts can delay subsequent JavaScript execution and DOM initialization when their endpoints respond slowly.

Audit all references to:

- `Main_Startfirebase()`
- `Main_EventVersion()`
- `Main_EventPlay()`
- `Main_EventPreview()`
- `Main_EventToken()`
- Other `Main_Event*` functions.
- `gtag()`
- `firebase.initializeApp()`
- `firebase.analytics()`
- `FirebaseApp`
- `FirebaseCrashlytics`

Trace each function before removing it.

Do not indiscriminately remove functions based solely on their names.

Preserve legitimate functionality that may share telemetry-related functions.

Use lightweight no-op implementations where necessary to maintain compatibility with existing callers.

Replace useful native exception reporting with local Android logging.

Do not introduce replacement external logging services.

Reference the upstream developer's example commit for removing Crashlytics and associated services:

https://github.com/fgl27/SmartTwitchTV/commit/b421b6a504a922da1e0bfd53a29610801c84ff29

The customized application must compile without the upstream developer's private Firebase configuration.

Do not remove Twitch-side viewing activity, legitimate Twitch API requests or authenticated playback behavior.

## 10. Upstream update removal

This is an independently maintained private application.

Automatic updates from the original developer are unnecessary and could overwrite customized functionality.

Disable:

- Automatic upstream APK update checks.
- Automatic upstream web interface update checks.
- Automatic upstream APK downloads.
- Automatic upstream interface replacement.
- Upstream update-related background timers.
- Installation of the original upstream APK through the customized application.

Audit:

- `Main_checkVersion()`
- `Main_CheckUpdate()`
- `Main_CheckUpdateResult()`
- `Main_checkWebVersionId`
- `Main_checkWebVersionResumeId`
- Native APK download and installation methods.
- Update-related settings.
- Associated background workers.

Preserve local version information in the About screen.

Remove obsolete update settings and interface elements where appropriate.

Do not leave broken buttons, misleading notifications or nonfunctional settings.

Updates to STTV will be performed manually through the private repository.

## 11. Optional background activity optimization

Optional features must not unnecessarily block the primary interface from becoming usable.

Preserve useful functionality while eliminating redundant work.

### 11.1 Continuous ping monitoring

The preliminary audit identified:

```java
PingRuntime.exec("ping -c 1 api.twitch.tv");
```

Audit:

- `SetPing()`
- `StartPing()`
- `CheckPing()`
- `DoGetPing()`

Make continuous ICMP monitoring optional and disabled by default unless another essential feature depends on it.

Preserve useful playback statistics and network diagnostics.

When monitoring is disabled, prevent misleading latency values and false network warnings.

### 11.2 Google Drive synchronization

Preserve Google Drive backup and synchronization functionality.

However:

- Do not make synchronization a prerequisite for interface initialization.
- Defer optional synchronization until the main interface becomes usable.
- Preserve existing backup configuration.
- Prevent race conditions during local and remote state restoration.
- Ensure disabled synchronization does not generate unnecessary network requests.
- Handle unavailable Google endpoints gracefully.

Do not confuse optional Google Drive synchronization with developer-side Google Analytics.

### 11.3 Android TV launcher integration

Preserve Android TV home-screen channel integration where possible.

Defer unnecessary launcher synchronization until after interface initialization.

Avoid redundant synchronization during every startup.

### 11.4 Notifications

Preserve notification functionality when explicitly enabled.

Prevent disabled notification features from initiating unnecessary background network activity.

### 11.5 Third-party emotes

Preserve all existing supported third-party emote providers.

Where practical:

- Initialize emotes when chat requires them.
- Cache reusable emote information.
- Avoid redundant requests.
- Prevent unavailable emote providers from blocking the primary interface.

### 11.6 Playback history workers

Preserve all local and Twitch-side watching history functionality.

Defer only nonessential maintenance tasks where doing so is demonstrably safe.

Do not change authenticated playback behavior.

### 11.7 DNS prefetch and preconnect

Audit HTML connection hints.

Remove obsolete or unnecessary connections to services that are no longer used.

Retain appropriate connection optimizations for essential Twitch services.

## 12. Network resilience

Optional external services must not indefinitely block application startup.

Implement appropriate:

- Bounded timeouts for optional requests.
- Asynchronous execution of nonessential operations.
- Graceful failure handling.
- Reasonable retry limits.
- Redundant request prevention.
- Local fallback resources.
- Cancellation of unnecessary background work when the application stops.

Do not globally reduce network timeouts.

Do not modify synchronous Twitch authentication.

Do not interfere with playback buffering, Twitch chat, OAuth or authenticated playback.

Do not introduce:

- Mandatory VPN connections.
- Custom DNS requirements.
- New proxy services.
- External relay servers.
- Replacement telemetry providers.
- New remote interface dependencies.

The application should remain usable on ordinary internet connections without unnecessary dependencies.

## 13. Android application identity

The Android application ID must be:

```gradle
applicationId "com.rifuni.tv.testing"
```

The application display name must be:

```text
SmartTwitchTV Lite
```

Requirements:

- The customized application must coexist with the original SmartTwitchTV.
- Avoid unnecessary internal Java package renaming.
- Audit hardcoded application identifiers.
- Audit manifest references.
- Audit FileProvider authorities.
- Audit content-provider authorities.
- Audit application-specific permissions.
- Audit notification identifiers.
- Audit PendingIntent behavior.
- Audit Android TV launcher integration.
- Audit deep links.
- Audit OAuth redirect handling.
- Use `${applicationId}` placeholders where appropriate.
- Preserve upstream copyright notices and licensing.

Do not assume existing application data automatically migrates between the original and customized applications.

A fresh Twitch login on the customized application is acceptable.

Subsequent launches must preserve authenticated sessions and settings correctly.

## 14. Dependency management

Retain the upstream modified AndroidX Media3 implementation unless replacement is necessary and verified.

Upstream dependency:

https://github.com/fgl27/media

Resolve the appropriate Media3 revision according to the upstream documentation and build configuration.

Do not unnecessarily upgrade:

- Gradle.
- Android Gradle Plugin.
- Android SDK requirements.
- Media3.
- Core Android dependencies.

Do not replace the playback engine solely to reduce APK size.

Maintain compatibility with Android TV versions supported by the upstream application wherever practical.

Remove dependencies only after confirming they are no longer required.

Do not introduce additional libraries unnecessarily.

## 15. Windows-compatible development and build process

The primary development environment is Windows using Visual Studio Code.

Provide a reproducible build process compatible with this environment.

Where necessary:

- Adapt Linux-only shell scripts into PowerShell or Windows-compatible Node.js scripts.
- Use the existing Gradle wrapper.
- Support `gradlew.bat`.
- Resolve required Android SDK components.
- Resolve the required Java version.
- Resolve the upstream Media3 dependency.
- Automate local asset preparation.
- Automate production JavaScript and CSS generation.
- Remove build requirements for upstream private Firebase configuration.
- Verify compilation from a clean checkout.

Do not assume Android Studio is installed.

If Android Studio or additional SDK components are required, document the precise requirements.

Do not commit:

- `local.properties` containing personal machine paths.
- Signing credentials.
- Private keystores.
- OAuth tokens.
- Personal configuration.
- Build caches.
- Unnecessary generated binaries.

Use appropriate `.gitignore` rules.

If release signing credentials are unavailable, produce a debug-signed installable APK.

Document how to configure persistent release signing for subsequent builds.

Preserve signing identity across updates.

## 16. Private GitHub Actions workflow

Create a private APK compilation workflow for `Paowee/STTV`.

Before enabling automation, inspect inherited upstream workflows.

Disable or adapt workflows that could:

- Publish releases automatically.
- Publish source code publicly.
- Deploy GitHub Pages.
- Upload data to external services.
- Push to upstream repositories.
- Trigger unnecessary external integrations.

The replacement workflow should:

- Support manual triggering through `workflow_dispatch`.
- Use an appropriate GitHub-hosted runner.
- Install required build dependencies.
- Resolve the upstream Media3 dependency.
- Prepare bundled local web assets.
- Compile the Android application.
- Verify the resulting APK.
- Upload the compiled APK as an access-controlled workflow artifact.
- Record APK size and build status.
- Avoid leaking credentials through logs.
- Use minimally scoped workflow permissions.
- Pin external GitHub Actions dependencies to trusted revisions where practical.

Do not automatically publish GitHub Releases.

Do not automatically distribute APKs publicly.

Do not introduce AI-powered GitHub Actions that consume additional API credits.

Ordinary compilation and verification should be performed using deterministic build tools.

Avoid unnecessary automated builds on every commit.

Manual workflow execution is preferred to conserve GitHub Actions usage.

## 17. Startup instrumentation

Add lightweight, timestamped local diagnostics for:

- Android activity creation.
- Native initialization.
- WebView initialization.
- Local HTML loading.
- JavaScript initialization.
- Twitch authentication initiation.
- Twitch authentication completion.
- Initial Twitch content retrieval.
- Optional service initialization.
- Time until the primary interface becomes interactive.

Use Android Logcat or an equivalent local logging mechanism.

Do not log:

- OAuth tokens.
- Authorization headers.
- Refresh tokens.
- Credentials.
- Sensitive request payloads.
- Personal account information.

Do not transmit logs externally.

Make verbose diagnostic logging configurable or restrict it to debug builds where appropriate.

Instrumentation should make it possible to distinguish:

- Native startup delay.
- WebView startup delay.
- JavaScript initialization delay.
- Authentication delay.
- Twitch content retrieval delay.
- Optional service delay.

## 18. Testing and verification

Perform all tests supported by the available development environment.

At minimum, verify:

- Successful compilation.
- Correct application ID.
- Correct display name.
- Valid APK signing.
- Presence of required bundled assets.
- Absence of broken static asset references.
- Absence of telemetry-related JavaScript reference errors.
- Absence of unnecessary Firebase dependencies.
- Absence of upstream interface replacement.
- Correct manifest configuration.
- Preservation of synchronous authentication.
- Preservation of the native JavaScript bridge.
- Correct behavior of disabled optional features.
- Absence of provider authority conflicts.

Where an Android TV device or suitable emulator is available, additionally test:

- Cold startup without a VPN.
- Cold startup with a VPN.
- Warm startup.
- Startup with GitHub Pages unavailable.
- Startup with Firebase Hosting unavailable.
- Startup with Google Analytics endpoints unavailable.
- Existing authenticated account startup.
- New Twitch account authentication.
- Account switching.
- Live streams.
- VODs.
- Clips.
- Twitch chat.
- Third-party emotes.
- Watching history.
- Multistream playback.
- Picture-in-picture playback.
- Hardware video decoding.
- Android TV remote navigation.
- Google Drive synchronization.
- Optional notifications.
- Application restart.
- Settings persistence.

Do not fabricate test results.

Distinguish compilation verification, static source inspection and actual device testing.

If no suitable Android TV device is available, provide exact ADB and Logcat instructions for performing remaining tests.

## 19. APK size verification

Record:

- Original upstream APK size.
- Modified APK size.
- Compressed APK size difference.
- Bundled runtime asset size.
- Removed dependencies.
- Remaining dependencies.
- Newly introduced dependencies.
- Estimated installed storage requirements where available.

Use APK Analyzer, Android SDK tools or equivalent tooling.

Verify that unnecessary development assets are not included in the finished APK.

A smaller APK is beneficial but is not the primary success criterion.

Prioritize:

1. Functionality preservation.
2. Startup reliability.
3. Developer-side telemetry removal.
4. Reduced external dependencies.
5. Reduced background activity.
6. Reasonable APK size.

## 20. Implementation workflow

When instructed to execute the initial STTV implementation, proceed in the following order:

1. Verify repository privacy and Git configuration.
2. Audit the current startup architecture.
3. Inspect inherited GitHub Actions workflows.
4. Establish the custom application ID.
5. Remove external analytics scripts.
6. Remove native Firebase telemetry.
7. Package the web interface locally.
8. Resolve local asset, JavaScript bridge and OAuth compatibility.
9. Optimize WebView caching.
10. Disable automatic upstream updates.
11. Optimize optional background services.
12. Add local startup instrumentation.
13. Establish Windows-compatible build automation.
14. Compile the APK.
15. Establish the private GitHub Actions build workflow.
16. Perform available regression tests.
17. Record APK size and dependency changes.
18. Document results.

Do not stop after producing an implementation plan.

Perform the actual modifications when requested.

Resolve compilation errors where possible rather than stopping at the first failure.

Use existing build tools and deterministic checks instead of repeatedly performing expensive broad repository audits.

Keep major changes independently reversible.

Do not rewrite the entire application.

Do not perform unrelated refactoring.

Do not repeatedly attempt an identical failing command without investigating the cause.

## 21. Git and commit standards

Use descriptive commit messages.

Examples:

- `build: establish private STTV application identity`
- `privacy: remove Firebase analytics and crash reporting`
- `perf: bundle local WebView runtime assets`
- `perf: eliminate unnecessary startup cache clearing`
- `refactor: disable upstream update mechanisms`
- `perf: defer optional background network activity`
- `build: add Windows-compatible APK build scripts`
- `ci: add private Android APK build workflow`
- `docs: document startup architecture and test results`

Commit substantial changes separately.

Do not include unrelated modifications in a commit.

Do not force-push.

Do not discard existing uncommitted user changes.

Do not modify the original upstream repository.

Push only to the verified private origin when authorized.

## 22. Engineering documentation

Maintain technical documentation separately from README.md.

Suggested documentation structure:

```text
docs/
├── STARTUP_AUDIT.md
├── BUILD.md
├── CHANGELOG.md
├── NETWORK_ENDPOINTS.md
├── DEPENDENCIES.md
├── TESTING.md
└── KNOWN_ISSUES.md
```

Document:

- Original startup architecture.
- Modified startup architecture.
- Confirmed startup bottlenecks.
- Removed external dependencies.
- Remaining external network endpoints.
- Removed telemetry.
- Build requirements.
- APK size comparisons.
- Actual test results.
- Known limitations.
- Regression risks.
- Instructions for installation and diagnostics.

Do not duplicate the entire documentation across multiple files.

Keep documentation accurate and maintainable.

Update documentation when corresponding implementation details change.

## 23. Final deliverables

The initial implementation should produce:

- Complete modified source code.
- Installable Android TV APK.
- Windows-compatible build instructions.
- Private GitHub Actions compilation workflow.
- Detailed implementation changelog.
- Dependency comparison.
- External network endpoint inventory.
- Original versus modified APK size comparison.
- Startup architecture comparison.
- Actual startup performance measurements where available.
- Regression testing report.
- Known limitations and unresolved issues.
- ADB installation instructions.
- Logcat diagnostic instructions.

Preferred APK filename:

```text
STTV-rifuni-testing.apk
```

Store compiled APKs locally or as private GitHub Actions artifacts.

Never publish them publicly.

## 24. Acceptance criteria

The completed application must:

- Use `com.rifuni.tv.testing`.
- Display the name SmartTwitchTV Lite.
- Install alongside the original application.
- Load its primary interface from local bundled assets.
- Eliminate normal interface-loading dependence on GitHub Pages and Firebase Hosting.
- Contain no unnecessary developer-side Google Analytics or Firebase telemetry.
- Preserve synchronous Twitch authentication.
- Preserve authenticated viewing and watching history.
- Preserve core Twitch browsing, playback and chat functionality.
- Avoid unnecessary automatic upstream updates.
- Prevent optional network services from unnecessarily blocking startup.
- Remain compatible with Android TV.
- Be reproducibly buildable on Windows.
- Support private GitHub Actions compilation.
- Remain entirely private.

## 25. Agent conduct and resource efficiency

The repository owner uses a limited Codex allowance.

Use available reasoning and execution resources efficiently.

- Read existing documentation before performing redundant audits.
- Reuse verified findings from previous sessions.
- Avoid unnecessary tool calls.
- Avoid indiscriminate repository-wide refactoring.
- Prefer targeted modifications.
- Use deterministic compilation and testing tools.
- Investigate errors before retrying builds.
- Maintain useful implementation checkpoints.
- Record unresolved work before concluding a session.
- Do not claim completion when significant functionality remains unverified.
- Do not fabricate APK sizes or performance measurements.
- Do not introduce new services without justification.
- Do not spend excessive effort pursuing cosmetic or insignificant size reductions.

If an implementation cannot be completed within the available session, leave the repository in a coherent, recoverable state and document precisely what remains.

These instructions are persistent across development sessions.

Privacy, synchronous Twitch authentication and core functionality preservation take precedence over optional optimizations.