# STTV Expressive · Phase 4

Phases 1–3 are complete. The 2026 hybrid release is frozen at `2026-frozen`. Read [AGENTS.md](AGENTS.md) and [the changelog](docs/CHANGELOG.md) first. From a clean checkout, fetch tags and start `compose-rewrite` at that tag, or switch to the branch if it already exists. Leave main and the legacy WebView, HTML and JavaScript untouched. No cleanup pass.

## Native target

Preserve LeaF-inspired branding and the release application ID `bms.rifuni.twitch.expressive`. Use Kotlin, Jetpack Compose for TV and Media3. Target the Strong LEAP-S1 with 2 GB RAM. Avoid WebView initialization, bound image caches, use lazy grids and release inactive preview players. Measure memory, cold start and scrolling on the target hardware. Keep release signing in GitHub Actions and use the separate debug app for testing.

## Do Not Sanitize

Keep the custom purple focus accents, mint details, dark surfaces, Google Sans Flex typography, squircle avatars and tight single-line headers with middle dots. Do not revert to generic Material 3 defaults. Preserve the centered retractable sidebar, focus rings and optional motion.

## Remote and playback contract

- On browsing grids, hold Up to refresh and hold OK for thumbnail options. Short presses still navigate and select. Left from the first column opens the sidebar.
- In Following, hold Right to refresh. Left or Back opens the sidebar without switching to Live.
- Preserve D-pad focus and scroll position after dialogs and playback. Respect autoplay preferences. Keep previews inside the focused thumbnail with live-only badges and uptime. Retain recording durations, watched positions and History.
- Start with a native Live screen and rail on the new branch. Compare focus, long presses, preview switching and Back against the frozen build before expanding to the remaining screens. Preserve accounts, blocking, language preferences and history throughout migration.
