# STTV Expressive design and Twitch ad research

Research and documentation checked on **2026-12-17**. The project keeps its existing HTML/CSS/JavaScript WebView interface and native Media3 player; no Compose migration or ad-handling changes were made.

## Material 3 Expressive references

- [Material Design blog](https://m3.material.io/blog), accessed 2026-12-17. The current index listed the Nov 18, 2026 Compose Material 3 1.5.0 stable announcement and the Nov 16, 2026 parametric prototyping article as its newest posts.
- [Material Android is Compose-first](https://m3.material.io/blog/material-is-compose-first), published May 19, 2026; accessed 2026-12-17. Google describes Expressive themes, lists, emphasized type, and component styles, while stating that ongoing Android Material feature work is Compose-first. This app deliberately applies the design direction within its existing WebView architecture.
- [Material 3 Shape](https://m3.material.io/styles/shape/overview), accessed 2026-12-17. Used as guidance for a cohesive shape scale and expressive but restrained surfaces.
- [Adding Motion Physics with Jetpack Compose](https://m3.material.io/blog/m3-expressive-motion-theming), published May 20, 2025; accessed 2026-12-17. The article distinguishes Expressive and Standard motion; the WebView implementation uses short, low-cost CSS transitions and honors reduced-motion preference rather than importing a Compose animation system.

The theme uses the existing locally bundled Roboto and icon fonts, reusable CSS custom properties, dark Twitch-purple accents, TV-sized focus outlines, rounded dialogs/tiles/controls, and 140 ms color/border/shadow transitions. No external runtime assets or libraries were added.

## Advertisement research

### Decision

**No ad-mitigation method was integrated.** The potentially relevant recent community work is aimed at the Twitch browser player, but this application loads its own local interface through `WebViewAssetLoader` and plays streams through native Media3 `ExoPlayer`. A browser-player userscript cannot be assumed to affect Media3 HLS requests; adapting it would require changing the playback/request path and would risk stability. No third-party proxy, token forwarding, TLS change, authentication change, or watching-history change was introduced. Existing advertisement behavior is unchanged.

### Sources reviewed

- [Helli24/TwitchAdSolutions, v68.22.0 implementation commit](https://github.com/Helli24/TwitchAdSolutions/commit/7423fbfa920356c06740275a238608522997b63c), committed **2026-12-16 23:04 UTC**; GitHub reports the commit signature as verified. The change touches the `vaft` userscript and uBlock resource to add Twitch VOD-page ad request handling and adds test cases. The linked [changelog](https://github.com/Helli24/TwitchAdSolutions/blob/7423fbfa920356c06740275a238608522997b63c/CHANGELOG.md) is dated **2026-12-17** and claims 1,465 checks, including replay-page, live-page, request-hook, and playlist cases. Those are project-reported checks, not independently run or verified here. Its changelog’s motivating field logs are from Firefox 133 and report ads playing on replays before the change; they do not establish post-change success on this app, Android WebView, or Media3. The README describes a userscript-manager/uBlock installation and player-worker interception; it also records that Twitch backup streams served ads on Nov 24–25 and that the issue returned for some viewers on Dec 2 (README status dated Dec 3), indicating ongoing instability. The repo’s [MIT license](https://github.com/Helli24/TwitchAdSolutions/blob/master/LICENSE) is permissive but requires retaining its notice if code is reused. **Rejected:** no browser-player userscript runtime exists in this app, the implementation does not target native Media3 playback, and current independent compatibility/success evidence is absent. Its remote script-update model also conflicts with the local-runtime-dependency constraint unless substantially reworked.
- [Helli24/TwitchAdSolutions latest commit](https://github.com/Helli24/TwitchAdSolutions/commit/9167fed616b9984de5b483214eb03864fc9cd370), **2026-12-16 23:04 UTC**. Verified diff: a one-line README version-reference change by an unsigned GitHub Actions bot. It is not evidence of a separate working confirmation; the preceding signed implementation commit above is the substantive change.
- [pixeltris/TwitchAdSolutions](https://github.com/pixeltris/TwitchAdSolutions) and [GitHub repository metadata](https://api.github.com/repos/pixeltris/TwitchAdSolutions), checked **2026-12-17**. The original project is archived; the API reports its last push as **2026-03-05**, outside the 30-day window. A recent metadata `updated_at` is not a code-change or successful-test date. **Rejected as current evidence:** archived upstream code cannot satisfy the recency/verification bar on its own.
- [Marketing Dive: Twitch debuts shoppable, skippable ads](https://www.marketingdive.com/news/twitch-debuts-shoppable-skippable-ads-as-twitchcon-feels-growing-pains/874614), published **2026-11-13**; accessed 2026-12-17. It reports a planned December open beta for Twitch skippable ads. This is a platform ad-format announcement, not a viewer-side bypass or mitigation implementation and provides no Media3 compatibility evidence.

### Compatibility and safety notes

The recent `vaft` fork is actively changing and documents its own automated tests, but no independently confirmed Android TV/WebView/Media3 success was found within the 30-day window. Its browser hooks and extension/userscript setup do not line up with the app’s native playback path. No code was copied, so the candidate’s MIT notice was not added to the app. No security audit of the candidate’s full code or legal review of Twitch terms was performed; because it was not integrated, no credentials or playback requests were redirected. The platform’s ordinary commercial-break behavior remains an acceptable fallback.

## TV redesign review · 2026-12-19

The first pass (a50208ba6) added a stylesheet, but the inline layout, generated focus rules and WebView still produced competing states. The grid defaulted to black with a thin gray line, drawer selection and focus were nearly indistinguishable, and the loading animation ran four overlapping elements. The error banner also gave a fallback bitmap more space than its recovery instructions.

### Design decisions

- [Google's Expressive research](https://design.google/library/expressive-material-design-google-research) informed the hierarchy of one prominent action, high-emphasis names and quieter secondary information.
- [Material button groups](https://m3.material.io/components/button-groups/overview) informed the connected search options, changing their silhouettes on focus and press. [Android TV focus](https://developer.android.com/design/ui/tv/guides/styles/focus-system) informed the separate selected rail, bright drawer focus and card perimeter. Existing directional handlers still own movement and restoration.
- The theme uses the local typefaces, viewport-scaled corners, high-contrast focus and a mint progress accent. The grid retains percentage-based aspect ratios and the existing row offsets. The card palette stays configurable. Turn off app animations to suppress the additional motion. The WebView stays transparent over Media3.
- Removed overlapping loading elements, multiple text effects, inactive compositor hints and duplicate focus styles. The Android packager copies only the six font files referenced by the icon stylesheet, preserving WOFF fallback. No runtime dependency or network request was added.

### Ad research follow-up · 2026-12-19

Checked the [commit history](https://api.github.com/repos/Helli24/TwitchAdSolutions/commits?per_page=4) against the Nov 19–Dec 19 window. [v68.23.0](https://github.com/Helli24/TwitchAdSolutions/commit/02e440d4cc9e24a3f43535a0c111ebfc7fd34d4a) and [v68.23.1](https://github.com/Helli24/TwitchAdSolutions/commit/e8a10c455e2172965d4acbbc34d4aa2edfa9da58), both dated Dec 17, concern replay handling and quality selection. [Project documentation](https://github.com/Helli24/TwitchAdSolutions) targets a browser userscript or content blocker. [Community reports](https://github.com/Helli24/TwitchAdSolutions/issues/36) do not establish safe, independent success in this native Media3 path. [Twitch terms](https://www.twitch.tv/p/terms-of-service) restrict interference with service limitations. Rejected for lack of verified compatibility, playback risk and platform concerns. No code imported, authentication forwarded or request handling changed.
