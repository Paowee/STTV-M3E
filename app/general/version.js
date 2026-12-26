/*
 * Copyright (c) 2017-∞ Felipe de Leon <fglfgl27@gmail.com>
 *
 * This file is part of SmartTwitchTV <https://github.com/fgl27/SmartTwitchTV>
 *
 * SmartTwitchTV is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * SmartTwitchTV is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with SmartTwitchTV.  If not, see <https://github.com/fgl27/SmartTwitchTV/blob/master/LICENSE>.
 *
 */
/* Modified for STTV Expressive by Paowee on 2026-12-17. */

//Spacing for release maker not trow errors from jshint
var version = {
    VersionBase: '3.0',
    publishVersionCode: 379,
    WebVersion: 'March 17 2026',
    changelog: [
        {
            title: 'About and browsing fixes',
            changes: [
                'About groups app and device details above the credits and keeps the sign-off in the scrollable area.',
                'History now matches Live, Videos and Clips. Cards keep the watched date and resume time below the title.',
                'Channel names stay visible beside the timer on Videos and Clips.',
                'Centered the controls above History and Blocked. Empty lists keep focus on those controls and hide thumbnail options.'
            ]
        },
        {
            title: '3.0.405 · Final WebView UI update',
            changes: [
                'This is the last version to improve the WebView interface. The WebView build is frozen at 3.0.405.',
                'Future interface work will focus on the native Android TV app.',
                'Added a personal sign-off at the bottom of About.'
            ]
        },
        {
            title: 'Home and navigation',
            changes: [
                'Live opens with Front Page picks and adds live streams without duplicates. Signed-in recommendations now appear here too.',
                'The sidebar moves the page as it expands. Its icons stay centered when you collapse it.',
                'Open Following from the sidebar. Press ← to return to the sidebar or hold → to refresh.',
                'Compact headers show your location and remote shortcuts. The clock uses Google Sans Flex.',
                'On browsing grids, hold ↑ to refresh or hold OK for thumbnail options. Tap OK to open the selection.'
            ]
        },
        {
            title: 'Cards and previews',
            changes: [
                'Videos and Clips now use the Live card layout, with durations and watched progress in place of live indicators.',
                'Profile photos use rounded squares. Missing photos load in batches, including repeat appearances by one creator.',
                'Clips clears its loading indicator when results arrive, even with the sidebar open. Incomplete results are handled safely.',
                'Thumbnail-size previews follow the image bounds on shorter rows. Rounded corners and inset edges keep the focus outline visible.',
                'Live previews retain the live badge, viewer count and uptime. End notices stay inside the preview.'
            ]
        },
        {
            title: 'Menus and playback',
            changes: [
                'Find Following channels, My Channel, History and Blocked in the User Menu. Select your profile to manage accounts.',
                'Back from View Channel returns directly to the previous screen.',
                'Settings, About, Controls, Exit and thumbnail options use Android dialogs. Focus transitions respect the animation setting.',
                'Choose time ranges, video sorting and history options, confirm deletion or adjust thumbnail colors with RGB sliders.',
                'Removed User Games from the player feed. Games remains available, and Live History now leads directly to User VOD.',
                'Resume a video, choose an end-of-playback action or replace a multistream slot with the remote.',
                'Updated player and navigation icons. License links now appear after the credits.'
            ]
        },
        {
            title: 'Accounts and settings',
            changes: [
                'Android dialogs guide account pairing and Google Drive backup. Canceling dismisses the prompt and stops polling.',
                'The optional mature content password uses a masked Android prompt. Language flags shows translated Yes and No choices.',
                'Debug builds skip automatic updates and disable manual update checks. Release builds keep the usual updater.'
            ]
        }
    ]
};
