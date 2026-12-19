# Dependency inventory

## Android build and runtime

| Component | Current use | Change in this implementation |
| --- | --- | --- |
| Android Gradle Plugin `8.13.2` / Gradle wrapper | Android build | Retained; no toolchain upgrade. |
| Android SDK platform `35` / Build Tools `35.0.0` | Compile, package, and inspect APK | Retained. |
| Modified AndroidX Media3 | Playback and HLS | Retained and pinned to the commit in `apk/media.commit`; no playback-engine replacement. |
| AndroidX WebKit `1.14.0` | `WebViewAssetLoader` | Retained; no new library was added for local asset serving. |
| AndroidX Leanback, TV Provider, Gson, Tray, desugaring | Existing UI, launcher integration, JSON, preferences, and compatibility | Retained. |
| Firebase BOM, Analytics, Crashlytics, Google Services plugin | Developer telemetry | Removed from app and root Gradle configuration. Builds no longer need private Firebase configuration. |

No new third-party runtime library was introduced. The project keeps its original Java package namespace (`com.fgl27.twitch`) while the stable Android application ID is `bms.rifuni.twitch.expressive`.

## Web build dependencies

The root `package.json` contains the existing deterministic release tooling (`html-minifier`, `jshint`, `prettier`, `uglify-js`, `crass`, and `shelljs`). The unused `firebase` npm dependency was removed. `package-lock.json` is now tracked so a clean build can use `npm ci`.

The latest `npm ci` reported 9 dependency audit findings. They were not auto-fixed or upgraded as part of this startup-focused change; review them separately before changing these pinned build tools.

## Media3 provenance

The Media3 source remains the modified upstream repository `https://github.com/fgl27/media`, pinned by full commit SHA in `apk/media.commit`. `apk/prepare-media.js` checks out that SHA into ignored build storage. No Media3 dependency was replaced, and no source is pushed upstream.