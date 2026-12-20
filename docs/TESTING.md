# Build and regression test record

The test results below describe the earlier SmartTwitchTV Lite build. For STTV Expressive, use the [current build guide](BUILD.md) and the [ADB checks](#repeatable-adb-checks).

## Build verification

| Check | Result |
| --- | --- |
| Windows build | `apk/build.ps1` completed successfully using JDK 17, Android SDK platform 35, Node.js, npm, Git, and the Gradle wrapper. |
| Web production generation | Passed during the Gradle asset-preparation task; JavaScript lint and minification completed. |
| Local asset references | Passed: generated HTML references and local CSS font URLs resolve within the packaged output. No Firebase/Google Analytics scripts were found in generated HTML. |
| Android package/display name | `com.rifuni.tv` / `SmartTwitchTV Lite`, verified with Android `aapt`. |
| APK signature | Debug APK; `apksigner` verified v1 and v2 signatures. v3/v3.1/v4 and SourceStamp are not present. |
| Required APK assets | `assets/index.html`, `assets/LICENSE`, and `assets/githubio/js/main.js` verified in the APK. Android launcher resources are generated from local image files. |
| APK output | `apk/app/build/outputs/apk/debug/STTV-rifuni.apk`, 9,569,755 bytes. |
| Runtime WebView assets | 1,459,794 uncompressed bytes; two generated Android TV launcher drawables total 4,726 bytes. |

The upstream APK baseline is approximately 4.16 MB from the preliminary repository audit, not a local original APK remeasured during this run. Against that approximate baseline, the debug APK is about 5.41 MB larger; installed storage was not independently measured. Firebase/Google Services build dependencies and the npm `firebase` dependency were removed; no runtime library was added.

`npm ci` reported 9 dependency audit findings (4 moderate, 5 high) and deprecated transitive packages. They were not auto-fixed or upgraded. Gradle also reports existing deprecated API usage; the build warns that some Gradle features will be incompatible with Gradle 9.

## Android TV smoke test

- Device: Skyworth LEAP_S1 / HP4028, Android 14, API level 34.
- The final APK was installed under `com.rifuni.tv`; its fresh app data was cleared before the final first-launch run. The process remained alive after startup.
- `AndroidRuntime` error log count: 0.
- The measured first-launch timeline from the final debug build was:

| Marker | Elapsed from activity creation |
| --- | ---: |
| Activity created | 2 ms |
| Preferences initialized | 329 ms |
| WebView layout inflated | 6,165 ms |
| Loading layout initialized | 6,238 ms |
| Native handlers initialized | 6,290 ms |
| Native initialization complete | 6,329 ms |
| WebView initialized | 6,460 ms |
| Local HTML load started | 9,033 ms |
| Local HTML loaded | 9,457 ms |
| JavaScript initialized | 10,704 ms |
| Twitch authentication flow started | 10,706 ms |
| Authentication initialization completed | 11,844 ms |
| Initial Twitch content requested | 12,154 ms |
| Initial Twitch content loaded | 13,051 ms |
| Primary interface interactive | 13,186 ms |

The final clean-data run of the stable package reached the interactive marker in 13,186 ms. An earlier fresh launch on the same device measured 15,286 ms; VPN state and network conditions were not recorded, so this is not a controlled comparison. The logs show layout inflation (about 5.8 seconds after preferences initialization) as the largest observed startup segment. The authentication marker records completion of the first-run authentication/token-check initialization; an interactive Twitch account login was not performed.

## Not exercised on a device

No authenticated account or personal credentials were entered. Interactive OAuth login, account switching, authenticated watching history, live/VOD/clip playback, Twitch chat, third-party emotes, multistream, picture-in-picture, Google Drive restore/sync, notifications, and launcher-channel image display still need owner-led regression testing. Offline-host failure behavior and VPN/no-VPN startup comparisons were not simulated. A successful build or startup smoke test does not establish those features as verified.

## Repeatable ADB checks

Use a test device without the signed release installed. The debug APK uses a different signing key. Replace the example address with your device address.

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
$device = '192.168.0.69:5555'
& $adb connect $device
& $adb -s $device 'install' '-r' 'apk\app\build\outputs\sttv-m3e\STTV-M3E.apk'
& $adb -s $device 'shell' 'am' 'start' '-n' 'bms.rifuni.twitch.expressive/bms.rifuni.twitch.expressive.PlayerActivity'
& $adb -s $device 'logcat' '-d' '-v' 'time' '-s' 'STTV_PlayerActivity:I' | Where-Object { $_ -match 'startup ' }
& $adb -s $device 'logcat' '-d' '-v' 'time' '-s' 'AndroidRuntime:E'
```

The filtered startup output contains stage names and elapsed milliseconds only. Do not share unfiltered debug logs; playback/provider diagnostics may contain sensitive URLs or request data.