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

## Made for the remote

STTV Expressive is [Paowee’s](https://github.com/Paowee) Android TV fork of [SmartTwitchTV](https://github.com/fgl27/SmartTwitchTV). Its Material 3 Expressive interface uses rounded Google Sans Flex lettering, dark surfaces, and a bright focus ring you can follow from the couch.

| Browse live streams | Move through the sidebar |
| --- | --- |
| [![Live grid with the wavy loading indicator on the focused preview](docs/screenshots/live.png)](docs/screenshots/live.png) | [![Sidebar with Games selected and Live focused](docs/screenshots/nav.png)](docs/screenshots/nav.png) |
| The wavy indicator shows which preview is loading. The rest of the grid stays visible. | Dark purple marks the page you’re on. Light lilac shows where pressing **OK** will take you. |

<sub>Captured on Android TV with STTV Expressive 3.0.381. Select a screenshot to view it at full size.</sub>

## Inside the player

![robcdee live with stream details, playback statistics, the clock, and the pause button in focus](docs/screenshots/player.png)

Press **OK** while watching to bring up the timeline and controls. The highlighted button shows what **OK** will do next. Press **Down** with the controls closed to toggle chat.

| Seek through the stream | Keep chat open |
| --- | --- |
| [![Focused seek bar with a one-second jump and target timestamp](docs/screenshots/seek.png)](docs/screenshots/seek.png) | [![Live Twitch chat along the right edge of the screen](docs/screenshots/chat.png)](docs/screenshots/chat.png) |
| Press **Up** from Pause, then **Left** or **Right** to preview a seek. | Press **2** or **Fast Forward** to put chat beside the video. |

<sub>Captured on Android TV during a live stream by robcdee. The TV captures the controls and public chat, but the video appears black (sorry, widevine is a PITA).</sub>

## Watching and browsing

- **Find a channel.** Open Search or browse Games, Live, Videos, and Clips. [Connect your Twitch account](#authorization) to see the channels you follow.
- **Watch together.** Use picture-in-picture or multistream to follow more than one live channel. Playback capacity depends on the TV’s hardware.
- **Follow chat.** Adjust chat size and position, or use the emote picker. Live notifications show the streamer’s avatar, channel, title, and game.
- **Check playback.** See quality, buffering, latency, and network activity over a transparent background. Resume a VOD from your previous position or start over.

| Remote action | What it does |
| --- | --- |
| Press **Left** at the first column | Open the sidebar |
| Press **Left** again from the sidebar | Open your live feed |
| Hold **Left** on a thumbnail | Show options for that item |
| Hold **OK** on the browsing grid | Refresh the current page |
| Press **OK** during playback | Show the player controls |
| Open **Controls** in the sidebar | Read the full shortcut guide with **Up** and **Down** |

## Install or update

1. Download **STTV-M3E.apk** from the [latest stable release](https://github.com/Paowee/STTV-M3E/releases/latest).
2. Transfer the APK to your TV and open it with a file manager. If Android asks, allow that file manager to install unknown apps. You can turn this permission off after installation.
3. Choose **Install** or **Update**, then open **STTV Expressive** from your apps.

**Already using 3.0.380 or later?** Install the signed release over the existing app to keep your local settings. Updates are manual.

**Moving from the experimental build?** The new package, `bms.rifuni.twitch.expressive`, installs alongside `com.rifuni.tv.experimental`. Android keeps their data separate. Keep the old app while you restore your settings through **Settings → Sync, Backup and Restore** and check your accounts and history.

<details>
<summary>Install from a computer with ADB</summary>

With Android SDK Platform Tools installed and your TV connected and authorized, run these commands from the folder containing the APK. Replace `DEVICE_SERIAL` with the identifier shown by the first command.

```sh
adb devices
adb -s DEVICE_SERIAL install -r STTV-M3E.apk
```

</details>

## Authorization

You can browse and watch public streams without signing in. Connect your Twitch account to see followed channels, use subscriber emotes, and send chat messages.

1. **On your TV**, press **Left** from the first column to open the sidebar. Select **Add User** at the top. If you see a profile instead, select it and choose **Add User**.
2. Leave the code visible on the TV. **On your phone or computer**, open the Twitch activation address shown on the TV and enter the code. Only use a code you requested on your own TV.
3. Sign in on Twitch if prompted. Check the username before continuing. If it’s the wrong account, switch accounts first.
4. Review the requested permissions and choose **Authorize** if you agree. The app requests access to your profile, follows, subscription status, and chat, including permission to send messages.
5. **Back on the TV**, wait for the app to confirm access. Your profile should replace **Add User** in the sidebar. If the code expires, reopen **Add User** to get a new one.

<details>
<summary>See an example of the Twitch authorization screen</summary>

The [original SmartTwitchTV example](https://fgl27.github.io/SmartTwitchTV/screenshot/logging.png) shows **SmartTV Android TV by fgl27**. The name, layout, and permissions on your screen may differ. Review the live prompt before approving access.

<p align="center">
  <img src="docs/screenshots/authorization.png" width="400" alt="Twitch authorization example showing the account, requested permissions, and Authorize and Cancel buttons">
</p>

</details>

For technical details, see [Twitch’s device code flow](https://dev.twitch.tv/docs/authentication/getting-tokens-oauth/#device-code-grant-flow).

## Settings, performance, and privacy

![Settings on Android TV showing language, backup, chat, interface and notification options](docs/screenshots/settings.png)

The APK bundles the HTML, CSS, JavaScript, and fonts. Android WebView loads the interface locally, and a [pinned Media3 build](apk/media.commit) handles playback. The interface groups repeated resize events and uses short focus transitions to limit layout work on older TVs.

| Feature | Network behavior |
| --- | --- |
| Browsing and playback | Twitch still handles content, authentication, streams, and watching history. |
| Chat | Chat can load emotes and recent messages from third-party services, including BetterTTV, FrankerFaceZ, and 7TV. |
| Backups | Google Drive sync runs when you configure it. |
| Ping to Twitch | Enabled by default. Turn off **Enable ping monitoring** in Settings to stop periodic pings to `api.twitch.tv`. |

This fork removes Firebase Analytics, Crashlytics, Google Analytics, and the upstream automatic interface and APK update checks. See the [network inventory](docs/NETWORK_ENDPOINTS.md) and [startup audit](docs/STARTUP_AUDIT.md) for implementation details.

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
