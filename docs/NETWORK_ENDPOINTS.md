# Network endpoint inventory

This inventory identifies endpoints used by application features, not a packet capture. Twitch playback playlists and user-selected links can contain dynamic hosts that cannot be exhaustively enumerated from source. No authentication tokens, client secrets, or authorization headers are included here.

## Essential Twitch services retained

| Endpoint or endpoint family | Purpose | Startup behavior |
| --- | --- | --- |
| Twitch OAuth validation/token URLs (`AddCode_ValidateUrl`, `AddCode_UrlToken`) | Synchronous validation, app-token acquisition/refresh, and authentication | Retained without converting the native bridge to asynchronous calls or changing its timeout. |
| `https://api.twitch.tv/helix/` and existing Kraken compatibility URLs | Twitch browsing, followed content, categories, history, notifications, and launcher content | Retained for existing features. |
| Twitch GraphQL endpoint configured for `PlayClip_BaseUrl` | Playback access tokens and content queries | Retained for live streams, VODs, and clips. |
| `https://usher.ttvnw.net/` | Twitch HLS playlists for live streams and VODs | Retained for playback. |
| `wss://irc-ws.chat.twitch.tv:443` | Twitch chat send/receive | Retained. |
| Twitch static CDN and badges | Stream artwork, avatars, and badges | Retained; hints remain for the primary Twitch API and static CDN. |

Twitch requests are not developer-side analytics and were not removed. Authenticated playback and Twitch-side watching/history behavior remain part of the application.

## Optional services retained

| Endpoint or endpoint family | Purpose | Activation |
| --- | --- | --- |
| `https://api.betterttv.net/`, `https://cdn.betterttv.net/` | BetterTTV emote metadata and images | Chat/emote feature. |
| `https://api.frankerfacez.com/` | FrankerFaceZ emote metadata | Chat/emote feature. |
| `https://7tv.io/` | 7TV emote metadata | Chat/emote feature. |
| `https://recent-messages.robotty.de/` | Recent Twitch chat messages | Existing chat initialization behavior. |
| Google OAuth and Drive v3 endpoints in `BackupSync.js` | User-enabled backup/synchronization | Only when Google Drive backup is configured/enabled; not developer analytics. |
| ICMP ping to `api.twitch.tv` | Optional latency/connectivity diagnostics | Enabled by default in 3.0.380. Turn off ping monitoring in Settings to stop polling. |
| Android TV `TvProvider` | Launcher channel/preview integration | Local Android provider. Content refresh remains delayed and uses Twitch content only when enabled/available. Launcher placeholder artwork is now bundled as app resources. |

Existing third-party playback proxy options in `PlayHLS.js` remain user-configurable; they are not required for local interface startup.

## Removed from normal app startup

- GitHub Pages and Firebase Hosting as primary/fallback WebView interface hosts.
- Firebase JavaScript SDK, Google Analytics/Tag Manager scripts, native Firebase Analytics, Crashlytics, and telemetry submissions.
- Automatic upstream version JSON requests and upstream APK download/install requests.
- GitHub Pages launcher placeholder-image requests; those images now use bundled Android resources.
- Early DNS/preconnect hints to optional emote providers and badges. The providers themselves remain available when their features need them.

## OAuth callback exception

The registered callback URL remains `https://fgl27.github.io/SmartTwitchTV/release/index.html` for compatibility with the existing Twitch OAuth registration. `PlayerActivity` recognizes only that exact host/path with an OAuth `code` or `error`, transfers its query/fragment to the local asset URL, and does not load it as application HTML. No GitHub Pages/Firebase Hosting replacement is introduced.

## Local static fallback behavior

`Main_GetAppImageUrl()` chooses bundled image paths on the Android asset origin. Its original remote URLs remain as fallbacks for browser-based source testing; they are not used by the bundled Android interface path. User-initiated external links and dynamic Twitch media CDN URLs are separate from app startup dependencies.