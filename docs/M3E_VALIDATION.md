# STTV Expressive validation · 19 December 2026

This record supplements the older baseline in TESTING.md. Review findings and the ad research follow-up are in M3E_AD_RESEARCH.md.

## Reproduce

- Run `node --test tests/expressive.test.cjs` to check incomplete emote tags, mixed valid ranges and variable-height settings scrolling.
- Use the prerequisites in BUILD.md. With dependencies and pinned Media3 already present, run `apk\gradlew.bat -p apk :app:testDebugUnitTest :app:copySttvExpressiveApk --offline --max-workers=3`. The app unit-test task currently reports NO-SOURCE. The production asset task runs JSHint, minification, local file checks and the telemetry check.
- Inspect `apk/app/build/outputs/sttv-m3e/STTV-M3E.apk` with aapt and apksigner. Compare packaged index.html, main.js and sttv-m3e.css against the generated HTML, release script and source CSS.
- On a test TV, update the experimental package with `adb install -r`. Check the existing baseline before and after. No clearing data or signing in is necessary for the public browsing checks.

## Checks across the redesign builds

- Local Chrome, 1280 × 720, intercepted network and synthetic streams. Checked the live grid, movement across cards, drawer, search choices, empty result, period picker, loading and settings. Moved through all 28 displayed settings in both directions and checked that each focused row stayed within its viewport. Verified the reduced-motion loading rule. Fixtures do not test network services.
- LEAP-S1, 1920 × 1080. Checked the live grid, remote movement, scroll, selected rail, drawer, Games, thumbnail options, channel, channel Videos, player metadata, seek bar, pause and resume, control tray, chat and Back to the previously selected card. Media3 presented frames, and the owner confirmed the picture on the TV. ADB captures showed black behind the overlay. The cause was not determined.
- A live session exposed two exceptions in ChatLive_checkEmotes. Mapped the bundled error offset to the missing range after a colon. Malformed entries are now skipped. The fixture tests exercise the failure without recording chat content.
- No interactive login, account switching, signed-in Following, synced history, backup/restore, paid features, picture-in-picture or multistream tests. Channel VOD browsing does not establish VOD or clip playback. Startup measurements are single observations with existing app data, not a controlled benchmark.

## Final debug build

- STTV Expressive 3.0.379, com.rifuni.tv.experimental. Debug v1 and v2 signatures verified. The two other installed packages stayed in place. SHA-256 is `3CD86D836A3C5F61E0722334819EC18FAD41AABCE35A05BD47FBBE3A133DC553`.
- APK size 9,457,440 bytes. Repackaging from a fresh output file removed incremental ZIP padding. Packaged web files decreased from 1,469,843 to 1,390,840 uncompressed bytes. The final HTML, script and theme matched the local files byte for byte.
- Both Node regression tests passed. The generated app passed the Chrome search, focus and reduced-motion checks. Existing Gradle deprecation and Android string-format warnings remain.
- Cold activity launch with existing app data reached the interactive marker in 8,639 ms. The final TV run restored Games, navigated to Live and opened a stream. The overlay reported AVC 1080p60. Checked focus on the transport button and chat settings. The final app process log had no uncaught JS exceptions, fatal exceptions or reported ExoPlaybackException during this smoke test.
