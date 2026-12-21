<p align="center">
  <img src="apk/app/src/main/res/mipmap-nodpi/ic_launcher.png" width="112" alt="STTV Expressive play icon with a mint sparkle">
</p>

<h1 align="center">STTV Expressive</h1>

<p align="center">
  An independent Twitch client for Android TV and Google TV.<br>
  Browse live channels, catch up on VODs, and follow chat with your remote.
</p>

<p align="center">
  <a href="https://github.com/Paowee/STTV-M3E/releases/latest/download/STTV-M3E.apk"><strong>Download the signed APK</strong></a> ·
  <a href="https://github.com/Paowee/STTV-M3E/releases/latest">Release notes</a> ·
  <a href="#install-or-update">Install or update</a> ·
  <a href="#authorization">Connect Twitch</a> ·
  <a href="#build-from-source">Build from source</a>
</p>

![Games on Android TV with a lavender focus ring around Just Chatting and two rows of category art](docs/screenshots/games.png)

## Features

Browse live channels, categories, VODs and clips; watch with remote-friendly playback and chat. Explore the illustrated guides for [browsing and discovery](https://github.com/Paowee/STTV-M3E/wiki/Browsing-and-Discovery), [player and playback](https://github.com/Paowee/STTV-M3E/wiki/Player-and-Playback), [remote controls](https://github.com/Paowee/STTV-M3E/wiki/Remote-Controls), and [chat and emotes](https://github.com/Paowee/STTV-M3E/wiki/Chat-and-Emotes).

## Install or update

Download the [latest release](https://github.com/Paowee/STTV-M3E/releases/latest) and install the signed APK on your TV. For detailed installation, ADB and migration steps, see [Installation and Updates](https://github.com/Paowee/STTV-M3E/wiki/Installation-and-Updates). You can also check for updates in Settings > App updates.

## Authorization

You can browse and watch public streams without signing in. To connect Twitch for follows, subscriber emotes and chat, see [Account and Authorization](https://github.com/Paowee/STTV-M3E/wiki/Account-and-Authorization).

## Settings, performance, and privacy

See [Settings and Personalization](https://github.com/Paowee/STTV-M3E/wiki/Settings-and-Personalization) for an illustrated guide, and [Architecture and Privacy](https://github.com/Paowee/STTV-M3E/wiki/Architecture-and-Privacy) for implementation details.

The APK bundles the HTML, CSS, JavaScript, and fonts. Android WebView loads the interface locally, and a [pinned Media3 build](apk/media.commit) handles playback. The interface groups repeated resize events and uses short focus transitions to limit layout work on older TVs.

| Feature | Network behavior |
| --- | --- |
| Browsing and playback | Twitch still handles content, authentication, streams, and watching history. |
| Chat | Chat can load emotes and recent messages from third-party services, including BetterTTV, FrankerFaceZ, and 7TV. |
| Backups | Google Drive sync runs when you configure it. |
| Ping to Twitch | Enabled by default. Turn off **Enable ping monitoring** in Settings to stop periodic pings to `api.twitch.tv`. |

This fork removes Firebase Analytics, Crashlytics, Google Analytics, and the upstream automatic interface and APK update checks. See the [network inventory](https://github.com/Paowee/STTV-M3E/wiki/Network-Endpoint-Inventory) and [startup audit](https://github.com/Paowee/STTV-M3E/wiki/Startup-Architecture-Audit) for implementation details.

## Reporting issues

STTV Expressive uses the original SmartTwitchTV codebase with a redesigned interface, developer telemetry removed, and changes to startup and playback error handling.

If you can reproduce a problem in the original SmartTwitchTV app, please [report it to the original maintainer](https://github.com/fgl27/SmartTwitchTV/issues). If you encounter a problem specific to STTV Expressive, please discontinue use of the app (this has been reworked for my own personal use only). If you're a developer, you're welcome to fork this repository and improve it yourself.

## Build from source

On Windows, install Git, JDK 17, Node.js 18 or later, Android SDK Platform 35, and Build Tools 35.0.0. From the repository root in PowerShell, run

```powershell
.\apk\build.ps1
node --test tests/expressive.test.cjs
```

The build script installs the locked npm dependencies, prepares the modified Media3 checkout, generates the WebView assets, and verifies the debug APK.

**Debug output** · `apk/app/build/outputs/sttv-m3e/STTV-M3E.apk`

Debug builds use a different signing key from GitHub releases. Use a separate test device or emulator if you already have the signed app installed.

[Build and signing guide](docs/BUILD.md) · [Testing](docs/TESTING.md) · [Known issues](docs/KNOWN_ISSUES.md) · [Changelog](docs/CHANGELOG.md)

## AI disclosure

Three AI coding agents contributed code to this fork. JetBrains Junie (`junie-agent`) implemented the initial Material 3 Expressive redesign. OpenAI Codex refined the interface and made changes to startup, playback error handling, and the build process. Gemini Hydrogen (via Google Antigravity) contributed bug fixes for language flags, debug launcher resources, relaunch WebView cleanup, and the drawer navigation hint.
As to why Codex was used: I got a free offer for ChatGPT Plus. Figured I should make it refine a program I use once in a while for entertainment.

## Credits and license

STTV Expressive builds on [fgl27’s SmartTwitchTV](https://github.com/fgl27/SmartTwitchTV) and [modified AndroidX Media3](https://github.com/fgl27/media). The project traces its roots to [CazuzaCzz’s Tizen fork](https://github.com/CazuzaCzz/smarttv-twitch/tree/tizen) of [Nikita Katchik’s smarttv-twitch](https://github.com/nkatchik/smarttv-twitch).

Paowee maintains STTV Expressive. The initial fork changes were made December 17–20, 2026.

Original contributions by Paowee are copyright © 2026 Paowee. Felipe de Leon and other contributors retain their respective copyrights.

The application is licensed under the [GNU General Public License v3.0](LICENSE). Google Sans Flex is bundled under the [SIL Open Font License](app/styles/fonts/GoogleSansFlex-OFL.txt). See the [dependency inventory](docs/DEPENDENCIES.md) for additional components.

See [artwork credits and third-party notices](ATTRIBUTION.md) for Twemoji flags and licenses.

This is an independent community project with no affiliation with or endorsement by Twitch or Google.

This is also a proof-of-concept that I made to test if AI can really make a developer's interface be rebuilt from the ground up with "optimizations" and a UI overhaul that uses full Material 3 Design (w/ Expressive).
