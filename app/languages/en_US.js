/*
 * Copyright (c) 2017–present Felipe de Leon <fglfgl27@gmail.com>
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
/* Modified for STTV Expressive by Paowee on 2026-12-20. */

//Spacing for release maker not trow errors from jshint
function en_USLang() {
    // This is a false/true var change if day comes first in your language eg (27/12/2010) day 27 month 12 year 2010
    //Then copy this and set it to true, if doesn't don't copy it
    Main_IsDayFirst = false;

    // This is the size of side pannel a adjustments may be needed here so it can fit all words in the horizontal axis
    // If it need ajustment or yours language just copy the below line and change it value until it does
    Sidepannel_MoveldefaultMargin = 14.5;

    //Below are variables to translate
    STR_NUMBER_SEPARATOR = ',';
    STR_KEY_UP_DOWN = 'PG up/down';
    STR_KEY_MEDIA_FF = 'or Fast Forward/Rewind';
    STR_GUIDE_EXTRA = 'or press key 2';
    STR_GUIDE_EXTRA2 = 'or press Next Track';
    STR_REFRESH = 'Refresh';
    STR_SEARCH = 'Search';
    STR_SETTINGS = 'Settings';
    STR_CONTROLS = 'Controls';
    STR_ABOUT = 'About';
    STR_HIDE = 'Hide';
    STR_SEARCH_EMPTY = 'Enter a search term.';
    STR_SEARCH_RESULT_EMPTY = 'No results found.';
    STR_SWITCH = 'Switch screens';
    STR_SWITCH_USER = 'Switch accounts';
    STR_SWITCH_VOD = 'Switch between VODs and highlights';
    STR_SWITCH_CLIP = 'Choose a time range (24 hours, 7 days, 30 days, or all time)';
    STR_GO_TO = 'Go to screen';
    STR_USER = 'User';
    STR_LIVE = 'Live';
    STR_GAMES = 'Games';
    STR_PLAYING = 'Playing';
    STR_FOR = 'for';
    STR_WATCHING = 'Watch time';
    STR_WAITING = 'Wait time';
    STR_SINCE = 'Since';
    STR_AGAME = 'A Game';
    STR_PLACEHOLDER_PASS = 'Enter your password…';
    STR_PLACEHOLDER_SEARCH = 'Search…';
    STR_PLACEHOLDER_OAUTH = 'Enter your authorization key…';
    STR_PLACEHOLDER_USER = 'Enter your Twitch username and press OK';
    STR_PLACEHOLDER_PRESS = 'Press OK to';
    STR_CHANNELS = 'Channels';
    STR_CHANNEL = 'Channel';
    STR_GOBACK_START = 'Press Back to return to the previous screen.';
    STR_IS_OFFLINE = 'has ended';
    STR_CHECK_HOST = ', checking host';
    STR_IS_SUB_ONLY = 'This video is only available to subscribers';
    STR_IS_SUB_ONLY_ERROR = 'is sub-only content.';
    STR_NOKEY_GENERAL_WARN = '';
    STR_REFRESH_PROBLEM = 'Nothing loaded. Check your connection and refresh.';
    STR_REFRESH_PROBLEM_ENTER = 'No content available. Check your connection and refresh.';
    STR_REFRESH_PROBLEM_ENTER_LANG =
        'No results for this language. Hold Left to change the language or press OK to refresh.';
    STR_NO = 'No';
    STR_FOR_THIS = 'for this';
    STR_PLAYER_PROBLEM = 'Unable to load the video. Check your connection. Closing player…';
    STR_VODS = 'VODs';
    STR_HIGHLIGHTS = 'Highlights';
    STR_CLIPS = 'Clips';
    STR_CONTENT = 'Content';
    STR_STREAM_ON = 'Streamed';
    STR_DURATION = 'Duration';
    STR_VIEW = 'View';
    STR_VIEWS = 'Views';
    STR_VIEWER = 'Viewer';
    STR_VIEWERS = 'Viewers';
    STR_EXIT_AGAIN = 'Press Back again to exit.';
    STR_EXIT_AGAIN_PICTURE = 'Press Back again to exit picture-in-picture.';
    STR_EXIT_AGAIN_MULTI = 'Press Back again to exit multistream.';
    STR_EXIT_MESSAGE = 'Exit STTV Expressive?';
    STR_EXIT = 'Exit';
    STR_CHANGELOG = 'Changelog';
    STR_CHANGELOG_SUMMARY = 'Changes included in this local build:';
    STR_CLOSE = 'Close';
    STR_MINIMIZE = 'Minimize';
    STR_CANCEL = 'Cancel';
    STR_RERUN = 'Rerun';
    STR_LIVE_CHANNELS = 'Live channels';
    STR_LIVE_HOSTS = 'Hosts';
    STR_LIVE_GAMES = 'Games live';
    STR_USER_CHANNEL = 'Followed Channels';
    STR_USER_MY_CHANNEL = 'My Channel';
    STR_USER_ADD = 'Add User';
    STR_USER_REMOVE = 'Remove User';
    STR_USER_ERROR = 'User not found.';
    STR_USER_HOSTING = 'hosting';
    STR_USER_HOSTED_BY = 'hosted by';
    STR_USER_SET = 'already set';
    STR_USER_MAKE_ONE = 'Switch to';
    STR_USER_NUMBER_ONE = 'The primary account determines which followed channels appear in the live feed.';
    STR_ADD_USER_SH = 'Add a Twitch account to see followed channels here.';
    STR_CLIP_DAY = '24h';
    STR_CLIP_WEEK = '7d';
    STR_CLIP_MONTH = '30d';
    STR_CLIP_ALL = 'all';
    STR_SEEK_BACK = 'Back';
    STR_SEEK_FORWARD = 'Forward';
    STR_JUMP_TIME = 'Jumping';
    STR_JUMP_TIME_CLICK_AGAIN = 'Press the same number again to jump';
    STR_JUMP_T0 = 'to';
    STR_JUMP_CANCEL = 'Jump canceled';
    STR_JUMP_TIME_BIG = ', beyond the end of the video';
    STR_SEC = 'Sec';
    STR_MIN = 'Min';
    STR_MS = 'Ms';
    STR_HR = 'Hr';
    STR_SOURCE = 'Source';
    STR_TWITCH_TV = 'STTV Expressive';
    STR_CLOSE_THIS = 'Press Back or OK to close.';
    STR_CLOSE_THIS2 = 'Press Back to close.';
    STR_CLOSE_THIS3 = 'Press Back or OK to close.';
    STR_PLAYER = 'Playback';
    STR_CHAT = 'Chat';
    STR_CHAT_SHOW = 'Show chat';
    STR_CURRENT_VERSION = 'Currently installed version';
    STR_LATEST_VERSION = 'latest available version';
    STR_CONTROLS_MAIN_2 = 'Select a video with the D-pad and press OK, Play/Pause, Previous Track, or 1.';
    STR_CONTROLS_MAIN_3 = 'Refresh the page.';
    STR_CONTROLS_MAIN_4 = 'Select Exit in the sidebar to close the app.';
    STR_CONTROLS_MAIN_5 = 'To force the app to close, hold Back.';
    STR_CONTROLS_MAIN_6 = 'Press Back, then use Up or Down, ' + STR_KEY_UP_DOWN + ' ' + STR_KEY_MEDIA_FF;
    STR_CONTROLS_MAIN_10 =
        'Open Search in the sidebar, enter a query, and press OK on the keyboard or select a search option.';
    STR_CONTROLS_MAIN_14 = 'Select About in the sidebar for app details.';
    STR_ABOUT_INFO_1 = 'STTV Expressive is a free Twitch client for Android TV.';
    STR_ABOUT_INFO_2 =
        'This independent app uses Twitch APIs and is not affiliated with Twitch.';
    STR_ABOUT_INFO_2_SOURCE = 'The browser version is for testing only.';
    STR_ABOUT_INFO_4 = 'Licensed under the GNU General Public License v3.0. Based on';

    STR_ABOUT_INFO_6 = 'App dependencies';

    STR_CONTROLS_PLAY_0 = 'or in the controls at the bottom of the player';
    STR_CONTROLS_PLAY_1 = 'Press OK to show player controls. When chat and the live feed are closed, you can also use the D-pad.';
    STR_CONTROLS_PLAY_2 = 'Press Back twice or press Stop to close the video.';
    STR_CONTROLS_PLAY_3 = 'Select Pause or Play in the player controls.';
    STR_CONTROLS_PLAY_4 = 'Press Up to open the preview feed.';
    STR_CONTROLS_PLAY_5 = 'Select Quality in the player controls to change the video quality.';
    STR_CONTROLS_PLAY_6 = 'If playback freezes, select the current quality again.';
    STR_CONTROLS_PLAY_7 = 'Press Down or 3 to toggle chat ' + STR_CONTROLS_PLAY_0;
    STR_CONTROLS_PLAY_8 = 'Move chat with Left, Page Up, or Rewind (VODs and clips only) ' + STR_CONTROLS_PLAY_0;
    STR_CONTROLS_PLAY_9 = 'Resize chat with Right or Page Down ' + STR_CONTROLS_PLAY_0;
    STR_CONTROLS_PLAY_10 = 'Adjust chat background brightness in the player controls.';
    STR_CONTROLS_PLAY_11 =
        'If live chat freezes, toggle Disable chat twice in the player controls.';
    STR_CONTROLS_PLAY_12 = 'Open the player controls, highlight Search, and press OK.';
    STR_CONTROLS_PLAY_13 =
        'Media keys control playback. Some also switch audio sources or video modes.';
    STR_CONTROLS_PLAY_14 =
        'Press 2 or Fast Forward to put chat beside the video or switch between picture-in-picture and 50/50 mode.';
    STR_F_DISABLE_CHAT = 'Disable chat';
    STR_OAUTH_IN =
        'An authorization key lets you chat with your account and use your emotes. You can add a key later.<br><br>Learn more at %x<br><br>Some devices require a mouse to confirm access.<br><br>Add a key for';
    STR_USER_CODE = 'Add an authorization key';
    STR_USER_CODE_OK = 'Key added successfully';
    STR_KEY_BAD = 'This key is no longer valid. Add a new one.';
    STR_OAUTH_WRONG = 'You selected';
    STR_OAUTH_WRONG2 = 'but this key belongs to';
    STR_FOLLOWING = 'Following';
    STR_FOLLOW = 'Not Following';
    STR_IS_SUB_NOOAUTH = 'and the app needs an authorization key to check your subscription.';
    STR_IS_SUB_NOT_SUB = 'and you are not subscribed to this channel.';
    STR_IS_SUB_IS_SUB = 'Your subscription is active, but playback failed. Try again.';
    STR_OAUTH_FAIL = 'Authorization failed. Check the key and try again.';
    STR_OAUTH_FAIL_USER = 'This key does not belong to';
    STR_NOKEY = 'No user';
    STR_NOKEY_WARN = 'Add a user first to follow or unfollow channels.';
    STR_FOLLOW_ISSUE =
        'Third-party apps can no longer follow or unfollow channels. The button only appears for channels you already follow.';
    STR_NOKUSER_WARN = 'Select Add User at the top of the sidebar to see the channels you follow.';
    STR_RESET = 'Restart the';
    STR_CLIP = 'Clip';
    STR_CHANNEL_CONT = 'Channel content';
    STR_NET_DOWN = 'No internet connection. Check your network and try again.';
    STR_NET_UP = 'Network connection restored';
    STR_FOLLOWERS = 'Followers';
    STR_FOLLOWER = 'Follower';
    STR_CANT_FOLLOW = ', unable to change follow status';
    STR_GAME_CONT = 'Game content';
    STR_YES = 'Yes';
    STR_REMOVE_USER = 'Remove this user';
    STR_PLACEHOLDER_PRESS_UP = 'Press Up to';
    STR_FOLLOW_GAMES = 'Followed Live Games';
    STR_USER_GAMES_CHANGE = 'Change between';
    STR_GUIDE = 'Hold OK';
    STR_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
    STR_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    STR_STARTED = 'Started';
    STR_VIDEOS = 'Videos';
    STR_REPLAY = 'Replay';
    STR_STREAM_END = 'exiting in';
    STR_STREAM_END_EXIT = 'Press Back to exit';
    STR_FEATURED = 'Front Page';
    STR_CREATED_AT = 'Created';
    STR_OPEN_BROADCAST = 'Open the VOD';
    STR_OPEN_LAST_BROADCAST = 'Open the latest VOD';
    STR_IS_LIVE = 'is now live';
    STR_OPEN_REWIND = 'Open rewind';
    STR_OPEN_REWIND_SUMMARY = 'Watch the full broadcast from the start';
    STR_OPEN_REWIND_FAIL = 'Rewind is unavailable for this stream.';
    STR_SHOW_ISLIVE_WARNING = 'Notify me when the streamer is live';
    STR_SHOW_ISLIVE_WARNING_SUMMARY =
        'While watching a clip or VOD, get a notification if the streamer is live. Open the live stream from the player controls.';
    STR_OPEN_CHAT = 'Press OK to open chat or wait for the stream to resume.';
    STR_STAY_OPEN = 'Stay on the stream';
    STR_STAY_OPEN_SUMMARY = 'The app will check periodically and resume playback when the stream returns.';
    STR_STAY_CHECK = 'Checking again in';
    STR_STAY_CHECKING = 'Checking whether the stream is live…';
    STR_STAY_CHECK_LAST = 'Last result:';
    STR_STAY_IS_OFFLINE = 'The stream is offline.';
    STR_NO_BROADCAST = 'No VOD';
    STR_NO_BROADCAST_WARNING = 'No VOD is available for this clip';
    STR_NO_CHAT = 'so chat is unavailable.';
    STR_IS_NOW = 'is now';
    STR_OPEN_HOST = 'Open the hosted stream';
    STR_SETTINGS_PLAYER = 'Playback';
    STR_SETTINGS_BUFFER_SIZE = 'Startup buffer';
    STR_SETTINGS_BUFFER_SIZE_SHORT_SUMMARY = 'Adjust the startup buffer';
    STR_SETTINGS_BUFFER_SIZE_SUMMARY =
        'Choose how much video to buffer before playback starts. Lower values start playback sooner. Increase the buffer if playback stalls. The maximum buffer depends on available memory.';
    STR_SETTINGS_BUFFER_LIVE = 'Live stream startup buffer';
    STR_SETTINGS_BUFFER_VOD = 'VOD and highlight startup buffer';
    STR_SETTINGS_BUFFER_CLIP = 'Clip startup buffer';
    STR_SETTINGS_LANG = 'Language';
    STR_LOADING_CHAT = 'Chat: Connecting to';
    STR_LOADING_FAIL = 'Chat connection timed out. Try again.';
    STR_CHAT_CONNECTED = 'Chat: Connected';
    STR_CHAT_SEND_DELAY = 'Message sent. It will appear after the chat delay.';
    STR_CHAT_DELAY = 'Chat: delay';
    STR_VOD_HISTORY_BASE = 'Resume where you left off or start over?';
    STR_VOD_HISTORY = STR_VOD_HISTORY_BASE;
    STR_VOD_HISTORY_FORM_LIVE = STR_VOD_HISTORY_BASE;
    STR_FROM = 'From:' + STR_BR;
    STR_FROM_START = STR_FROM + 'Start';
    STR_CHAT_END = 'Chat has ended.';
    STR_RECENT = ', Most recent';
    STR_VIWES = ', Most views';
    STR_NOKEY_VIDEO_WARN = 'Add a user to access followed videos.';
    STR_SWITCH_TYPE = 'Sort by date or views';
    STR_ENABLE = 'Enable';
    STR_ENABLED = 'Enabled';
    STR_DISABLE = 'Disable';
    STR_DISABLED = 'Disabled';
    STR_DARK_MODE = 'Dark mode';
    STR_BRIGHT_MODE = 'Bright mode';
    STR_RESTORE_PLAYBACK_WARN = 'Restoring your previous playback session…';
    STR_RESTORE_PLAYBACK = 'Restore previous playback';
    STR_RESTORE_PLAYBACK_SUMMARY =
        'Resume playback if Android closes the app while you are watching or switching apps.';
    STR_CHAT_FONT = 'Chat Font Size';
    STR_VIDEOS_ANIMATION = 'Animated Video Thumbnails';
    STR_VIDEOS_ANIMATION_SUMMARY =
        'Animate selected VOD and highlight thumbnails when a preview is available.';
    STR_SIDE_PANEL = 'Press Left at the edge of the grid or press Back to open the sidebar.';
    STR_SIZE = 'Size';
    STR_BRIGHTNESS = 'Brightness';
    STR_FORBIDDEN = 'This content is restricted in your region or only accessible via the official Twitch app.';
    STR_JUMPING_STEP = 'Interval';
    STR_SECOND = 'second';
    STR_SECONDS = 'seconds';
    STR_MINUTE = 'minute';
    STR_MINUTES = 'minutes';
    STR_CLOCK_OFFSET = 'Clock offset';
    STR_CLOCK_OFFSET_SUMMARY = 'Adjust the app’s main clock based on your preferred time offset.';
    STR_CLOCK_AM_PM = 'Clock style';
    STR_CLOCK_SYSTEM = 'Follow system';
    STR_CLOCK_AM_PM_SUMMARY = 'Use the device’s clock format or choose a 12-hour or 24-hour clock.';
    STR_CONTENT_LANG = 'Content language';
    STR_CONTENT_LANG_SUMMARY = 'Filter streams, VODs, and clips by language.';
    STR_APP_LANG = 'Application language';
    STR_APP_LANG_SUMMARY = 'Choose the language for menus and messages.';
    STR_ENTER_TO_OPEN = 'Press OK to open';
    STR_LANG_ALL = 'All';
    STR_NO_GAME = 'No game found for this';
    STR_EMPTY = 'Empty';
    STR_JUMP_BUFFER_WARNING = 'Wait for buffering to finish before seeking.';
    STR_CHAT_DISABLE = 'To show chat again, set Disable chat to No in the player controls.';
    STR_CLIP_FAIL = 'Unable to replay this video. Try again.';
    STR_CHAT_BRIGHTNESS = 'Chat background brightness';
    STR_PLAY_NEXT = 'Play Next';
    STR_PLAY_NEXT_IN = 'Playing next in';
    STR_PLAY_ALL = 'Play All';
    STR_AUTO_PLAY_NEXT = 'Autoplay the next clip';
    STR_SIDE_PANEL_BACK_MAIN_MENU = 'Back to main menu';
    STR_UP = 'Press up';
    STR_HOLD_UP = 'Hold Up or press 2';
    STR_LIVE_FEED = 'Live Feed';
    STR_VOD_DIALOG = 'Resume VODs';
    STR_VOD_DIALOG_SUMMARY =
        "Set the default behavior for playing VODs saved in your history. Choosing 'Always from the start' will also apply to VOD previews.";
    STR_VOD_DIALOG_START = 'Always from the start';
    STR_VOD_DIALOG_LAST = 'Always resume';
    STR_VOD_DIALOG_SHOW = 'Always ask';
    STR_END_DIALOG_OPT = 'End-of-playback options';
    STR_END_DIALOG_SETTINGS = 'End-of-playback countdown';
    STR_END_DIALOG_SETTINGS_SUMMARY =
        'Choose how many seconds to wait before the player takes the default action at the end of a stream, VOD, or clip.';
    //TODO improve more after this
    STR_END_DIALOG_DISABLE = 'Disable the timer';
    STR_CHAT_SIZE = 'Chat size';
    STR_CHAT_POS = 'Chat position';
    STR_CHAT_VIDEO_MODE = 'Video mode';
    STR_CHAT_SIDE_FULL = 'Full screen';
    STR_CHAT_PP_SIDE_FULL = 'Picture-in-picture';
    STR_CHAT_SIDE = 'Video and chat side by side';
    STR_CHAT_5050 = 'Split screen with chat';
    STR_SPEED = 'Speed';
    STR_QUALITY = 'Quality';
    STR_NORMAL = 'Normal';
    STR_AUTO = 'Auto';
    STR_VERY_LOW = 'Very low';
    STR_LOW = 'Low';
    STR_HIGH = 'High';
    STR_VERY_HIGH = 'Very high';
    STR_THUMB_RESOLUTION = 'Thumbnail quality';
    STR_THUMB_RESOLUTION_SUMMARY =
        'Choose the thumbnail resolution for streams, videos, and games.';
    STR_PLAYER_PROBLEM_2 = 'Unable to load stream details. Check your connection.';
    STR_PLAYER_RESYNC = 'Player restart';
    STR_PLAYER_MULTI_ALL = 'All';
    STR_QUALITY_PP = ['Small', 'Big', STR_PLAYER_MULTI_ALL];
    STR_QUALITY_MULTI = [STR_PLAYER_MULTI_ALL, 'Top left', 'Top right', 'Bottom left', 'Bottom right'];
    STR_QUALITY_MULTI_BIG = [STR_PLAYER_MULTI_ALL, 'Top', 'Bottom left', 'Bottom center', 'Bottom right'];
    STR_PLAYER_BITRATE_UNLIMITED = 'Unlimited';
    STR_PLAYER_BITRATE = 'Auto quality limits';
    STR_PLAYER_BITRATE_SHORT_SUMMARY = 'Set the maximum resolution and bitrate for Auto quality.';
    STR_PLAYER_BITRATE_SUMMARY =
        'Lower these limits if multiple streams cause buffering or dropped frames. Try 720p and 3 Mbps for smaller players.';
    STR_PLAYER_BITRATE_SUMMARY_ETC =
        'Switching between players with different limits may cause buffering. Use the same limits for both to reduce interruptions.';
    STR_PLAYER_MAIN = 'Main player';
    STR_PLAYER_RES_SMALL = 'Small players';
    STR_PLAYER_BITRATE_MAIN = 'Bitrate - ' + STR_PLAYER_MAIN;
    STR_PLAYER_BITRATE_SMALL = 'Bitrate - ' + STR_PLAYER_RES_SMALL;
    STR_PLAYER_RES_MAIN = 'Resolution - ' + STR_PLAYER_MAIN;
    STR_PLAYER_RES_SMALL = 'Resolution - ' + STR_PLAYER_RES_SMALL;
    STR_BLOCK_RES = 'Blocked resolutions';
    STR_BLOCK_RES_SHORT_SUMMARY = 'Exclude resolutions from Auto quality';
    STR_BLOCK_RES_SUMMARY =
        'Choose which resolutions Auto quality should skip.';
    STR_BLOCK_RES_SUMMARY_EXTRA =
        'XX stands for any two digits. You can still select blocked resolutions manually.';
    STR_BLOCKED = 'Blocked';
    STR_BLOCKED_NOT = 'Not blocked';
    STR_AUDIO_SOURCE = 'Audio source';
    STR_VOLUME_CONTROLS = 'Audio and volume';
    STR_AUDIO_ALL = 'Play audio from all streams';
    STR_AUDIO_ALL_ENA = 'All audio sources enabled';
    STR_AUDIO_ALL_100 = 'Set all volumes to 100%';
    STR_AUDIO_ALL_100_SET = 'All players are at full volume.';
    STR_VOLUME = 'Volume -';
    STR_AUDIO = 'Audio -';
    STR_DEF_QUALITY = 'Default player quality';
    STR_DEF_QUALITY_SUMMARY =
        "This setting applies to a single video. Multiple streams use Auto quality. For details, see '" +
        STR_PLAYER_BITRATE +
        "'.";
    STR_PICTURE_PICTURE = 'Picture-in-picture, 50/50, and multistream (live only)';
    STR_PICTURE_CONTROLS1 =
        'Press Up, select a live stream in the preview feed, then hold OK or press 1 for picture-in-picture.';
    STR_PICTURE_CONTROLS2 =
        'Select a preview to change the main stream. In picture-in-picture or 50/50 mode, hold OK or press 1 to replace the small or lower stream.';
    STR_PICTURE_CONTROLS4 = 'Press Down to swap the two streams in picture-in-picture.';
    STR_PICTURE_CONTROLS5 = 'Press Left to move the small video.';
    STR_PICTURE_CONTROLS6 = 'Press Right to resize the small video.';
    STR_PICTURE_CONTROLS7 =
        'Select Audio source in the player controls. Use Left or Right in 50/50 or multistream mode, or Previous Track and Next Track in picture-in-picture.';
    STR_PICTURE_CONTROLS3 = 'Hold Down to hear all streams.';
    STR_PICTURE_CONTROLS8 =
        'Select Player restart to refresh playback if chat and video drift apart. This does not synchronize separate streams.';
    STR_PICTURE_CONTROLS9 =
        'In picture-in-picture, use Speed to slow down the stream that is ahead until both streams match.';
    STR_PICTURE_CONTROLS10 = "Picture in picture video quality: Check the in-app '" + STR_PLAYER_BITRATE + "' settings";
    STR_PICTURE_CONTROLS11 =
        'Press Back twice to close the small or lower video and return to one stream.';
    STR_PICTURE_CONTROLS12 =
        'In picture-in-picture, press 2 or Fast Forward, or select Video mode to switch to 50/50. Both streams can display chat.';
    STR_PICTURE_CONTROLS13 = 'Select Multistream in the player controls.';
    STR_PLAYER_INFO_VISIBILITY_ARRAY = ['When player info is visible', 'Always visible', 'Never visible'];
    STR_SINGLE_EXIT = 'Exit with one press of Back';
    STR_SINGLE_EXIT_SUMMARY = 'Press Back once to exit playback, picture-in-picture, 50/50, or multistream.';
    STR_NOTIFICATION_OPT = 'Notification options';
    STR_NOTIFICATION_LIVE_DURATION = 'Streamer is Live notification duration (seconds)';
    STR_NOTIFICATION_LIVE_DURATION_SUMMARY = 'Choose how long the “Streamer is Live” notification stays visible. Android may limit the exact display time.';
    STR_NOW_LIVE_SHOW = 'Notify me when a channel I follow goes live';
    STR_TITLE_CHANGE_SHOW = 'Notify me when a channel I follow changes its title';
    STR_GAME_CHANGE_SHOW = 'Notify me when a channel I follow changes games';
    STR_NOW_LIVE_GAME_SHOW = 'Notify me when a game I follow goes live';
    STR_NOTIFICATION_BACKGROUND = 'Show notifications over other apps';
    STR_NOTIFICATION_BACKGROUND_SUMMARY =
        'Allow notifications in Android settings. On Android 11 and later, background notifications appear on a single line.';
    STR_NOTIFICATION_BACKGROUND_WARNING = 'Allow notifications in Android settings.';
    STR_NOTIFICATION_REPEAT = 'Notification repeat count';
    STR_NOTIFICATION_REPEAT_SUMMARY =
        'Android controls how long each notification stays visible, usually about three seconds. Choose how many times to repeat it.';
    STR_NOTIFICATION_SINCE = 'Skip notifications for streams already live for';
    STR_NOTIFICATION_SINCE_SUMMARY =
        'Skip notifications for streams that have been live longer than the selected time. This limits the number of alerts when you return.';
    STR_GLOBAL_FONT = 'Text and icon size';
    STR_GLOBAL_FONT_SUMMARY =
        'Adjust text and icon sizes throughout the app. Chat has its own font setting. Large text may be cut off.';
    STR_MAIN_MENU = 'Main Menu';
    STR_USER_MENU = 'User Menu';
    STR_CH_IS_OFFLINE = 'Is offline';
    STR_ROUND_IMAGES = 'Rounded channel images';
    STR_ROUND_IMAGES_SUMMARY = 'Square profile images may lose detail around the corners when rounded.';
    STR_SCREEN_COUNTER = 'Hide the position counter';
    STR_SCREEN_COUNTER_SUMMARY =
        'The counter shows your position and the number of items loaded so far. The total increases as you scroll.';
    STR_SWITCH_POS = 'Change the starting position';
    STR_SWITCH_POS_SUMMARY =
        'Start farther down the list to find older videos more quickly.';
    STR_USER_OPTION = 'Choose an action for';
    STR_MAIN_USER = 'Main user';
    STR_USER_TOP_LABEL = 'Select an account to see its options.';
    STR_USER_EXTRAS = 'Manage accounts';
    STR_LOW_LATENCY = 'Low latency';
    STR_GAME_SORT = 'Game preview order';
    STR_LIVE_FEED_SORT = 'Sidebar and preview feed order';
    STR_LIVE_FEED_SORT_SUMMARY =
        'Choose how to sort the sidebar feed and live previews. History shows the last item watched first. VODs show the newest first.';
    STR_A_Z = 'Alphabetical A - Z';
    STR_Z_A = 'Alphabetical Z - A';
    STR_LARGE_PROMPT_TEXT = 'Large text';
    STR_LARGE_PROMPT_TEXT_SUMMARY = 'Use larger text for warnings and Back button prompts.';
    STR_APP_ANIMATIONS = 'Enable app animations';
    STR_APP_ANIMATIONS_SUMMARY = 'Animate the sidebar, scrolling, and other transitions.';
    STR_UI_SETTINGS = 'Appearance, colors, and animations';
    STR_GENERAL_CUSTOM = 'Content, sorting, refresh, and timers';
    STR_RUNNINGTIME = 'App uptime:';
    STR_410_ERROR = 'Unable to get the video link.';
    STR_PRESS_ENTER_TO_CHANGE = 'Press OK to switch to';
    STR_CLICK_UNFOLLOW = '(Press OK to unfollow)';
    STR_CLICK_FOLLOW = '(Press OK to follow)';
    STR_TODAY = 'Today';
    STR_DROOPED_FRAMES = 'Skipped frames:';
    STR_BUFFER_HEALT = 'Buffer size (s):';
    STR_NET_ACT = 'Network activity (Mb):';
    STR_NET_SPEED = 'Network speed (Mb):';
    STR_LATENCY_TO_BROADCASTER = 'Stream latency';
    STR_LATENCY = 'Stream latency (s):';
    STR_CHAT_DELAY_LATENCY_TO_BROADCASTER = 'Based on ' + STR_LATENCY_TO_BROADCASTER;
    STR_PING = 'Ping to Twitch (ms):';
    STR_WARNINGS = 'Warnings';
    STR_WELCOME = 'Welcome to';
    STR_WELCOME_SUMMARY =
        'Open Controls to learn the remote shortcuts, or visit Settings to customize the app.';
    STR_WARNING_PHONE = 'Mobile device support';
    STR_WARNING_PHONE_SUMMARY =
        'This app is designed for TVs. For best results, use a remote with a D-pad, OK, and Back, or connect a keyboard.';
    STR_DPAD_POSTION = 'D-pad screen position';
    STR_DPAD_OPACITY = 'D-pad opacity';
    STR_DPAD_OPT = 'D-pad options';

    STR_MAX_RES = 'Max resolution:';
    STR_MAX_BIT = 'Max bitrate:';
    STR_MAX_LEVEL = 'Max level:';
    STR_MAX_FPS = 'Max fps per resolution:';
    STR_MAX_INSTANCES = 'Max instances:';
    STR_UNKNOWN = 'Unknown';
    STR_USER_LIVE = 'Press Left from the sidebar or press 3 to open your live feed.';
    STR_PP_WORKAROUND = 'Compatibility mode for multiple streams and previews';
    STR_PP_WORKAROUND_SUMMARY =
        'Try this if one video turns black when multiple streams are open. Leave it off if playback works normally.';
    STR_HISTORY_DISABLED = 'Watch history is turned off for this category.';
    STR_HISTORY_VOD_EMPTY = 'No VODs in your history yet.';
    STR_HISTORY_EMPTY_CONTENT = 'No watch history yet.';
    STR_TWITCH_BLOCK = 'Block on Twitch';
    STR_TWITCH_UNBLOCK = 'Unblock on Twitch';
    STR_TWITCH_BLOCKED = 'Blocked on Twitch.';
    STR_TWITCH_UNBLOCKED = 'Unblocked on Twitch.';
    STR_TWITCH_BLOCK_AUTH = 'To sync blocks, use Add User to sign in to the same Twitch account again. Local blocks stay on this app.';
    STR_TWITCH_BLOCK_ERROR = 'Twitch could not confirm the change. Check your block list.';
    STR_TWITCH_BLOCK_RETRY = 'Reopen the channel options and try again.';
    STR_TWITCH_LOCAL = 'Blocked in this app only. Twitch sync is unavailable.';
    STR_HISTORY = 'History';
    STR_WATCHED = 'Watched on';
    STR_UNTIL = 'until';
    STR_SORTING = 'Sorting';
    STR_DELETE_HISTORY = 'Clear this history';
    STR_DELETE_UNREACHABLE = 'Automatically remove unavailable content';
    STR_DELETE_UNREACHABLE_SUMMARY =
        'Remove deleted or unavailable VODs and clips from your history automatically.';
    STR_NAME_A_Z = 'Name A - Z';
    STR_NAME_Z_A = 'Name Z - A';
    STR_GAME_A_Z = 'Game A - Z';
    STR_GAME_Z_A = 'Game Z - A';
    STR_VIWES_MOST = 'Most views';
    STR_VIWES_LOWEST = 'Least views';
    STR_CHANNELS_MOST = 'Most channels';
    STR_CHANNELS_LOWEST = 'Fewest channels';
    STR_NEWEST = 'Most recently watched';
    STR_OLDEST = 'Least recently watched';
    STR_PRESS_ENTER_D = 'Press OK to delete';
    STR_LIVE_VOD = 'This stream is now a VOD.<br>Resuming playback at<br>';

    STR_DELETE_SURE = 'Are you sure you want to delete all';
    STR_CREATED_NEWEST = 'Newest first';
    STR_CREATED_OLDEST = 'Oldest first';
    STR_THUMB_OPTIONS = 'Thumbnail Options';
    STR_HISTORY_LIVE_DIS = 'Enable live history';
    STR_HISTORY_VOD_DIS = 'Enable VOD history';
    STR_HISTORY_CLIP_DIS = 'Enable clip history';
    STR_OPEN_GAME = 'Open the game';
    STR_OPEN_CHANNEL = 'Open the channel';
    STR_THUMB_OPTIONS_KEY = 'Press OK to apply an action or Back to cancel.';
    STR_DELETE_FROM_HISTORY = 'Remove from history';
    STR_CHECK_FOLLOW = 'Checking follow status…';
    STR_REFRESH_DELETE = 'Refresh the page to see the change.';
    STR_THUMB_OPTIONS_TOP = 'Hold Left for thumbnail options';
    STR_REPLACE_MULTI = 'Which stream should the new one replace?';
    STR_REPLACE_MULTI_ENTER = 'Press OK to replace the stream or Back to cancel.';
    STR_ALREDY_PLAYING = 'Already playing this';
    STR_STREAM_ERROR = 'Unable to open preview';
    STR_PP_MODO = 'Picture in picture mode';
    STR_4_WAY_MULTI_INSTANCES = 'Your device supports only %x simultaneous streams. Unable to start';
    STR_MULTI_EMPTY = 'Ended and/or empty';
    STR_4_WAY_MULTI = '4-way multistream';
    STR_CONTROLS_MULTI_0 = 'Multistream controls';
    STR_CONTROLS_MULTI_1 = 'Buffering? Lower Small player bitrate in Settings.';
    STR_CONTROLS_MULTI_2 = 'Press Up to add a stream from the feed.';
    STR_CONTROLS_MULTI_3 = 'When full, select a new stream, then one to replace.';
    STR_CONTROLS_MULTI_4 = 'Left or Right switches audio. Hold to hear all streams.';
    STR_CONTROLS_MULTI_5 = 'Press Back twice to exit multistream.';
    STR_CONTROLS_MULTI_6 = 'A fourth stream replaces this guide.';
    STR_PICTURE_LIVE_FEED = 'To start picture-in-picture, hold OK or press 1. Press Left to move the smaller video, Right to resize it, or Down to swap videos.';
    STR_MULTI_TITLE = ', select a preview to open or replace a stream. Use Left or Right to switch audio.';
    STR_FEED_END_DIALOG = ', press Back to return to the top menu';
    STR_BACK_USER_GAMES = 'Press Back to return to';
    STR_SHOW_LIVE_PLAYER = 'Show previews for live streams';
    STR_SHOW_VOD_PLAYER_WARNING = 'Resuming playback at';
    STR_SHOW_VOD_PLAYER = 'Show VOD previews';
    STR_SHOW_CLIP_PLAYER = 'Show clip previews';
    STR_PREVIEW_CLIP_NEXT = 'Play the next clip automatically when a preview ends.';
    STR_SHOW_SIDE_PLAYER = 'Show previews in the sidebar';
    STR_SHOW_FEED_PLAYER = 'Show video previews in the player feed';
    STR_SHOW_FEED_PLAYER_SUMMARY = 'Turn this off if previews slow down playback.';
    STR_DISABLED_FEED_PLAYER_MULTI = 'Disable previews during multistream';
    STR_DISABLED_FEED_PLAYER_MULTI_SUMMARY =
        'Turn off previews to reduce the load on your device while watching multiple streams.';
    STR_PREVIEW_ERROR_LOAD = 'Unable to load preview';
    STR_PREVIEW_ERROR_LINK = 'unreachable';
    STR_PREVIEW_VOD_DELETED = ', this VOD may have been deleted.';
    STR_PREVIEW_END = 'Preview ended.';
    STR_PLAYER_LAG_ERRO = 'Playback stopped. Check your network connection';
    STR_PLAYER_ERROR = 'The player could not start this video';
    STR_PLAYER_ERROR_MULTI = '. Try lowering Small player bitrate in Settings.';
    STR_PREVIEW_SIZE = 'Player preview size';
    STR_PREVIEW_SIZE_SUMMARY =
        'Choose the size of the preview that appears when you press Up during playback.';
    STR_PREVIEW_SIZE_ARRAY = ['Small', 'Medium', 'Large', 'Extra large'];
    STR_PREVIEW_SIZE_SCREEN = 'Screen preview size';
    STR_PREVIEW_SIZE_SCREEN_SUMMARY = 'Choose the size of the preview above the thumbnail.';
    STR_PREVIEW_VOLUME_SCREEN = 'Screen preview volume';
    STR_PREVIEW_VOLUME_SCREEN_SUMMARY = 'Adjust the volume of thumbnail previews.';
    STR_PREVIEW_SIZE_SCREEN_ARRAY = ['Thumbnail size', 'Larger'];
    STR_SIDE_PANEL_PLAYER_DELAY = 'Preview delay';
    STR_SIDE_PANEL_PLAYER_DELAY_SUMMARY =
        'Choose how long to wait before a sidebar preview starts.';
    STR_PREVIEW_VOLUME = 'Player Preview volume';
    STR_PREVIEW_VOLUME_SUMMARY = 'Adjust the volume of previews in the player feed.';
    STR_PREVIEW_OTHERS_VOLUME = 'Main volume during previews';
    STR_PREVIEW_OTHERS_VOLUME_SUMMARY =
        'Set the volume of active streams while a preview plays.';
    STR_SIDE_PANEL_PLAYER = 'Video preview settings';
    STR_START_AT_USER = 'Open the account list at startup';
    STR_START_AT_USER_SUMMARY = 'Choose an account each time the app starts. This turns off Restore previous playback.';
    STR_LAST_REFRESH = 'Last refreshed:';
    STR_PP_VOD_ERROR = 'Exit picture-in-picture or multistream to open this VOD.';
    STR_SETTINGS_ACCESSIBILITY = 'Warn when an accessibility service is active';
    STR_SETTINGS_ACCESSIBILITY_SUMMARY =
        'Show a warning when an Android accessibility service is active. Some devices may respond more slowly while these services are running.';
    STR_ACCESSIBILITY_WARN = 'Accessibility service detected';
    STR_ACCESSIBILITY_WARN_EXTRA = 'Learn more';
    STR_ACCESSIBILITY_WARN_EXTRA2 =
        'If the app freezes or slows down, close and reopen it. Check your Android accessibility settings if the problem continues.';
    STR_AUTO_REFRESH = 'Auto refresh timeout';
    STR_AUTO_REFRESH_SUMMARY = 'Refresh the current page automatically.';
    STR_AUTO_REFRESH_BACKGROUND = 'Refresh in the background';
    STR_AUTO_REFRESH_BACKGROUND_SUMMARY =
        'Refresh other pages at the selected interval while the app is open. Turn this off if refreshing several pages slows down your TV.';
    STR_MAIN_WINDOW = 'Main video';
    STR_MULTI_MAIN_WINDOW = 'Multistream main video';
    STR_MAIN_MULTI_BIG = 'Press Down, then Left or Right to change the main stream.';
    STR_SOURCE_CHECK = 'Switch from Source to Auto if playback stalls';
    STR_SOURCE_CHECK_SUMMARY =
        'If playback stalls at a fixed quality, the player switches to Auto and shows a notification.';
    STR_PLAYER_LAG = 'Playback stalled. Quality switched to Auto.';
    STR_PLAYER_SOURCE = 'Playback stalled. Video quality was reduced.';
    STR_TOO_ERRORS = 'or too many errors';
    STR_STREAM_ERROR_SMALL = 'Preview unavailable. The stream ended' + STR_TOO_ERRORS;
    STR_CONTROLS_MEDIA_FF = 'Press Left or Right to rewind or fast-forward a VOD or clip.';
    STR_VOD_MUTED = 'Dark sections of the timeline mark audio muted for copyright reasons.';
    STR_GIFT_SUB = 'has gifted you a sub!';
    STR_ANONYMOUS = 'Anonymous';
    STR_CHAT_BANNED = 'You are permanently banned from chatting in';
    STR_CHAT_WRITE = 'Write to chat';
    STR_CHAT_EXTRA = 'More chat settings';
    STR_PLACEHOLDER_CHAT =
        'Press OK to open the on-screen keyboard.';
    STR_CHAT_ROOMSTATE = 'Chat restrictions';
    STR_CHAT_NO_RESTRICTIONS = 'No restrictions';
    STR_OPTIONS = 'Options';
    STR_CHAT_DELL_ALL = 'Delete all';
    STR_CHAT_UNICODE_EMOJI = 'Unicode Emoji';
    STR_CHAT_TW_EMOTES = 'Twitch emotes';
    STR_CHAT_BTTV_GLOBAL = 'BTTV global';
    STR_CHAT_BTTV_STREAM = 'BTTV streamer';
    STR_CHAT_FFZ_GLOBAL = 'FFZ global';
    STR_CHAT_FFZ_STREAM = 'FFZ streamer';
    STR_CHAT_SEVENTV_GLOBAL = '7TV global';
    STR_CHAT_SEVENTV_STREAM = '7TV streamer';
    STR_CHAT_AT_STREAM = '@streamer';
    STR_CHAT_RESULT = 'Message preview';
    STR_CHAT_SEND = 'Send';
    STR_CHAT_EMOTE_EMPTY = 'No emotes available.';
    STR_CHAT_FOLLOWER_ONLY = 'Only followers can chat. You are not following';
    STR_CHAT_FOLLOWER_ONLY_USER_TIME = 'You have been following for';
    STR_CHAT_EMOTE_ONLY = 'Emote-only chat';
    STR_CHAT_CHOOSE = 'Choose a chat to send your message to, or press Back to cancel.';
    STR_CHAT_OPTIONS_TITLE = 'Message options';
    STR_CHAT_OPTIONS_KEYBOARD = 'Hide the on-screen keyboard automatically';
    STR_CHAT_OPTIONS_KEYBOARD_SUMMARY =
        'Choose when to hide the keyboard while writing a chat message.';
    STR_CHAT_OPTIONS_KEYBOARD_1 = 'Never';
    STR_CHAT_OPTIONS_KEYBOARD_2 = 'When a keyboard is connected';
    STR_CHAT_OPTIONS_KEYBOARD_3 = 'Always';
    STR_CHAT_OPTIONS_EMOTE_SORT = 'Sort emotes';
    STR_CHAT_OPTIONS_EMOTE_SORT_SUMMARY = 'Turn this off to keep emotes in the order supplied by the server.';
    STR_CHAT_OPTIONS_FORCE_SHOW = 'Keep chat visible while typing';
    STR_CHAT_OPTIONS_FORCE_SHOW_SUMMARY = 'Keep chat visible while writing a message.';
    STR_NOKEY_CHAT_WARN = 'Connect your Twitch account to send chat messages.';
    STR_CHAT_NOT_READY = 'Chat is not ready yet. Try again in a moment.';
    STR_CHAT_REDEEMED_MESSAGE_HIGH = 'Redeemed Highlight My Message';
    STR_CHAT_FIRST_MESSAGE_HIGH = 'FIRST MESSAGE';
    STR_CHAT_REDEEMED_MESSAGE_SUB = 'Redeemed a message in subscribers-only chat';
    STR_CHAT_OPTIONS = 'Chat options';
    STR_CHAT_HIGHLIGHT_STREAMER_MSG = 'Highlight streamer messages in dark pink';
    STR_CHAT_HIGHLIGHT_MOD_MSG = 'Highlight moderator messages in dark cyan';
    STR_CHAT_HIGHLIGHT_REDEEMED = 'Highlight reward messages in purple';
    STR_CHAT_HIGHLIGHT_FIRST = 'Highlight first-time chatters in dark pink';
    STR_CHAT_HIGHLIGHT_STREAMER = 'Highlight mentions of the streamer in dark red';
    STR_CHAT_HIGHLIGHT_USER = 'Highlight mentions of your username in dark green';
    STR_CHAT_HIGHLIGHT_USER_SEND = 'Highlight your own messages in dark green';
    STR_CHAT_SHOW_SUB = 'Show subscription messages in dark orange';
    STR_CHAT_HIGHLIGHT_BIT = 'Highlight Bits messages in dark yellow';
    STR_CHAT_HIGHLIGHT_ACTIONS = 'Show action messages, including bot actions';
    STR_CHAT_HIGHLIGHT_ACTIONS_SUMMARY =
        'Bots may repeat subscription alerts. Turn this off if the same alert appears twice.';
    STR_CHAT_INDIVIDUAL_BACKGROUND = 'Alternating chat backgrounds';
    STR_CHAT_INDIVIDUAL_BACKGROUND_SUMMARY =
        'In Auto mode, messages alternate between light and dark backgrounds when chat appears over the video. Otherwise, chat uses a light background.';
    STR_CHAT_INDIVIDUAL_LINE = 'Separate chat messages with a line';
    STR_CHAT_LINE_ANIMATION = 'Animate new messages as chat scrolls';
    STR_CHAT_LOGGING = 'Join chat with the current account';
    STR_CHAT_LOGGING_SUMMARY =
        'Choose Yes to join chat with your Twitch account. Choose No to read chat anonymously. Messages you send still use your account.';
    STR_CHAT_BOTS = 'Hide bots and commands that start with !';
    STR_CHAT_TIMESTAMP = 'Show message timestamps';
    STR_CHAT_USER_NOTICE = 'Show chat notices on screen';
    STR_CHAT_USER_NOTICE_SUMMARY =
        'Show chat updates on screen, such as a switch to emote-only mode.';
    STR_CHAT_NICK_COLOR = 'High-contrast usernames';
    STR_CHAT_NICK_COLOR_SUMMARY =
        'Choose a username color that is easy to read against the chat background.';
    STR_CHAT_CLEAR_MSG = 'Clear chat and remove deleted messages';
    STR_CHAT_SHOW_BADGES = 'Show user badges except those listed below';
    STR_CHAT_SHOW_BADGES_MOD = 'Show moderator badges';
    STR_CHAT_SHOW_BADGES_VIP = 'Show VIP badges';
    STR_CHAT_SHOW_BADGES_SHARED = 'Show shared chat badges';
    STR_CHAT_MESSAGE_DELETED = 'This message was deleted.';
    STR_CHAT_MESSAGE_DELETED_ALL = 'All messages from this user were deleted';
    STR_CHAT_MESSAGE_DELETED_TIMEOUT = 'This user was timed out for %duration. Their messages were removed.';
    STR_CHAT_CLEAR_MSG_SUMMARY =
        'Remove messages after a timeout or ban. When this is off, affected messages are highlighted in blue instead.';
    STR_OPEN_HOST_SETTINGS = 'Open the hosted stream when the current stream ends';
    STR_ALWAYS_STAY = 'Keep the player open when a live stream ends';
    STR_PING_WARNING = 'Show ping failure warnings';
    STR_PING_WARNING_SUMMARY =
        'If ping monitoring is enabled, display a warning after repeated ping failures. Monitoring is a separate setting.';
    STR_PING_MONITORING = 'Enable ping monitoring';
    STR_PING_MONITORING_SUMMARY = 'Periodically pings api.twitch.tv for latency and connectivity diagnostics.';
    STR_KEY_UP_TIMEOUT = 'Long-press delay (milliseconds)';
    STR_KEY_UP_TIMEOUT_SUMMARY =
        'Choose how long to hold a button before the app recognizes a long press.';
    STR_CURRENT_THUMB_STYLE = 'Current focus style';
    STR_NEW_THUMB_STYLE = 'New focus style';
    STR_COLOR_STYLE_TEXT = 'Press Up or Down to select an option. Press Back to close.';
    STR_SHADOWS = 'Shadows';
    STR_SHADOWS_NONE = 'None';
    STR_SHADOWS_WHITE = 'White';
    STR_SHADOWS_GRAY = 'Gray';
    STR_SHADOWS_BLACK = 'Black';
    STR_COLORS = 'Colors';
    STR_RESULT = 'Result';
    STR_APPLY = 'Apply changes';
    STR_COLOR_TYPE = 'Color type';
    STR_STYLES = 'Styles';
    STR_ENTER = 'Press OK';
    STR_COLOR_ARRAY = 'Background,Text,Border,Watched progress bar';
    STR_STYLES_ARRAY = 'Default,Custom,White,Grey,Red,Orange,Yellow,Green,Blue,Purple,Pink';
    STR_ENTER_RGB = STR_ENTER + ' to accept RGB change';
    STR_THUMB_STYLE = 'Selected thumbnail style';
    STR_OPEN_EXTERNAL_PLAYER = 'Open in an external player';
    STR_CHAT_SIDE_ARRAY = ['Left', 'Right'];
    STR_CHAT_BASE_ARRAY = ['Bottom right', 'Center right', 'Top right', 'Center top', 'Top left', 'Center left', 'Bottom left', 'Center bottom'];
    STR_CHAT_100_ARRAY = ['Right', 'Center', 'Left'];
    STR_NOTIFICATION_POS = 'Notification position';
    STR_NOTIFICATION_POS_ARRAY = ['Top right', 'Top center', 'Top left', 'Bottom left', 'Bottom center', 'Bottom right'];
    STR_LOWLATENCY_ARRAY = [STR_DISABLE, 'Normal (may buffer)', 'Lowest (may buffer more often)'];
    STR_LOWLATENCY_ENABLE_ARRAY = [STR_LOW_LATENCY + ' - ' + STR_DISABLED, STR_LOW_LATENCY + ' - Normal mode', STR_LOW_LATENCY + ' - Lowest mode'];
    STR_VOD_SEEK = 'VOD seek controls';
    STR_VOD_SEEK_SUMMARY =
        'Choose how quickly the seek interval increases when you hold Left or Right.';
    STR_VOD_SEEK_MIN = 'Initial seek interval';
    STR_VOD_SEEK_MAX = 'Maximum seek interval';
    STR_VOD_SEEK_TIME = 'Increase the seek interval after holding for';
    STR_UP_LOCKED = 'Press Up to lock the interval';
    STR_LOCKED = 'Interval locked. Press Up to change it.';
    STR_IN_CHAT = 'In Chat';
    STR_IN_SHARED_CHAT = 'in shared chat';
    STR_SHOW_IN_CHAT = 'Show the chat participant count or viewer count above chat';
    STR_SHOW_IN_CHAT_SUMMARY =
        'Compare the number of people in chat with the viewer count, even when the channel is offline.';
    STR_SHOW_IN_CHAT_VIEWERS = 'Show viewers';
    STR_SHOW_IN_CHAT_CHATTERS = 'Show chatters';
    STR_PLAYED = 'Played';
    STR_CHAPTERS = 'Chapters';
    STR_FROM_SIMPLE = 'from';
    STR_HIDE_MAIN_CLOCK = 'Hide main screen clock';
    STR_HIDE_PLAYER_CLOCK = 'Hide player clock';
    STR_HIDE_MAIN_SCREEN_TITLE = 'Hide main screen title';
    STR_HIDE_MAIN_SCREEN_TITLE_SUMMARY = 'The page title at the top of the screen, such as Live, Clips, or Settings.';
    STR_HIDE_ETC_HELP_INFO = 'Hide on-screen navigation tips';
    STR_HIDE_ETC_HELP_INFO_SUMMARY = 'Hide tips about remote shortcuts and long presses.';
    STR_INACTIVE_SETTINGS = 'Minimize the app after inactivity';
    STR_INACTIVE_SETTINGS_SUMMARY =
        'Choose how long the app can stay idle before it minimizes.';
    STR_INACTIVE_WARNING = 'The app will minimize due to inactivity in<br><br>%x<br><br>Press any button to continue.';
    STR_REMAINING = 'Remaining:';
    STR_PLAYER_INFO_VISIBILITY = 'Show playback statistics';
    STR_PREVIEW_SET = 'Preview settings';
    STR_PREVIEW_SHOW = 'Show preview';
    STR_PREVIEW_SIZE_CONTROLS = 'Preview size';
    STR_OLED_BURN_IN = 'OLED burn-in protection';
    STR_OLED_BURN_IN_SUMMARY =
        'Briefly turn the screen black for 50 milliseconds every 20 minutes. This setting is intended for OLED displays.';
    STR_AS = 'as';
    STR_MILLISECONDS = 'milliseconds';
    STR_HOUR = 'hour';
    STR_HOURS = 'hours';
    STR_RIGHT = 'Right';
    STR_LEFT = 'Left';
    STR_BOTTOM = 'Bottom';
    STR_TOP = 'Top';
    STR_AVG = 'Avg';
    STR_OFFSET = 'Offset';

    STR_PREVIEW = 'the preview';

    STR_EMBED = 'Embed player ';
    STR_CLICK_EXIT = 'Exit the player';
    STR_GO_FULL = 'Full screen';
    STR_GO_FULL_HELP = 'Click here or press 9 or F11.';
    STR_NOT_SUPPORT_BROWSER = 'This feature is unavailable in a browser.';

    STR_WARNING_BROWSER = 'Browser warning';
    STR_WARNING_BROWSER_SUMMARY =
        'This app is designed for Android TV. Some controls are unavailable in a browser.';
    STR_THUMB_OPTIONS_CLICK = 'Double-click an action to apply it. Click outside the menu to close it.';
    STR_CLOSE_THIS_BROWSER = 'Press Back or OK, or click outside to close.';

    STR_DISABLE_EMBED = 'Use the Twitch player for live streams and VODs';
    STR_DISABLE_EMBED_SUMMARY =
        'Turn this off to test the layout and text of the Android player.';

    STR_SPECIAL_FEATURE = 'Use a keyboard for this feature.';
    STR_FAIL_VOD_INFO = 'Unable to load VOD details.';

    STR_PROXY_DONATE_SUMMARY = 'To learn more or support the proxy maintainer, visit';

    STR_TTV_LOL = 'TTV LOL';
    STR_K_TWITCH = 'K-Twitch-Bypass';
    STR_T1080 = 'T1080';

    STR_PROXY_TIMEOUT = 'Proxy timeout (seconds)';
    STR_PROXY_TIMEOUT_SUMMARY =
        'Choose how long to wait for the proxy before connecting directly to Twitch.';

    PROXY_SERVICE = 'Proxy: ';
    PROXY_SERVICE_STATUS = 'Enabled and working';
    PROXY_SERVICE_OFF = 'Disabled in settings';
    PROXY_SERVICE_FAIL = 'Failed after %x attempts';

    PROXY_SETTINGS = 'Proxy settings';
    PROXY_SETTINGS_SUMMARY =
        'Only one proxy can be active at a time. The selected service handles stream link requests.';
    SEEK_PREVIEW = 'Seek Preview';
    SEEK_PREVIEW_SUMMARY =
        'Choose how preview images appear when you seek through a VOD.';
    SEEK_PREVIEW_SINGLE = 'Single image';
    SEEK_PREVIEW_CAROUSEL = 'Carousel of images';


    STR_CONFIRM = 'Confirm';

    STR_MATURE_NO_CHANGES = 'Enter your password to change mature content settings.';
    STR_MATURE_PROTECT = 'Require a password to change mature content settings';
    STR_MATURE_HELP_SET_PASS = 'Set a password and select Confirm. Press Back to cancel the change.';
    STR_MATURE_HELP_CHECK_PASS = 'Enter your password and select Confirm. Press Back to cancel the change.';

    STR_MATURE_DISABLED = 'Mature content is blocked.';
    STR_ENABLE_MATURE = 'Mature content';
    STR_ENABLE_MATURE_SUMMARY =
        'Turn this off to block content marked as mature.';

    STR_SCREEN_OFF = 'Turn off the screen (audio only)';

    STR_UNBLOCK_CHANNEL = 'Unblock channel';
    STR_UNBLOCK_GAME = 'Unblock game';
    STR_BLOCK_CHANNEL = 'Block channel';
    STR_BLOCK_GAME = 'Block game';
    STR_BLOCK_NO_USER = 'Add a user before blocking content.';
    STR_BLOCK_NO_CHANNEL = 'Unable to identify the channel for this item.';
    STR_BLOCK_OVERWRITE = 'Show blocked';
    STR_BLOCK_SORT_DATE = 'Sort by date blocked';
    STR_BLOCK_SORT_NAME = 'Sort by name (A–Z)';
    STR_BLOCK_EMPTY_CONTENT = 'No items of this type are blocked.';

    STR_NO_TOKEN_WARNING = 'Twitch may limit access to content when you are signed out. Try adding a user.';
    STR_NO_TOKEN_WARNING_429 = 'Twitch has limited requests. Add a user or try again later.';

    STR_ADD_USER_TEXT = 'On another device, open %site and enter the code %code';
    STR_ADD_USER_TEXT_COUNTER = 'Checking for approval in %d…';
    STR_ADD_USER_TEXT_COUNTER_NOW = 'Checking for approval…';
    STR_ADD_ERROR = 'Unable to start sign-in. Please try again.';
    STR_USER_TOKEN_ERROR = 'Your Twitch session has expired. Reconnect your account to continue.';

    STR_WRONG_PASS = 'Incorrect password. Try again.';
    STR_PASS_MATURE_ENABLED = 'Mature content is enabled. The previous password was removed.';

    STR_PLAYER_EXTRA_CODEC = 'Enhanced broadcasting (HEVC, AV1, 1440p and 4K)';
    STR_PLAYER_EXTRA_CODEC_SUMMARY = 'Most streams use AVC (H.264) up to 1080p60; HEVC/AV1 enable 1440p, 4K, and 60+fps where available.';

    STR_PLAYER_EXTRA_CODEC_SUMMARY1 =
        'This feature only works for logged-in users. Not all streams are supported — it depends on the streamer enabling it and whether Twitch provides it in your region.';

    STR_PLAYER_EXTRA_CODEC_SUMMARY_EXTRA = 'The app checks if your device supports HEVC or AV1 for higher-quality streams.';

    STR_PLAYER_EXTRA_CODEC_SUMMARY_EXTRA2 = 'Without device support, playback will be limited and may not work for enhanced streams.';

    STR_PLAYER_CODEC_AV1 = 'AV1';
    STR_PLAYER_CODEC_HEVC = 'HEVC';

    STR_PLAYER_CODEC_SUPPORTED = 'Supported by this device';
    STR_PLAYER_CODEC_NOT_SUPPORTED = 'Your device does not support this codec. Enabling it may cause playback errors.';

    STR_PLAYER_EXTRA_CODEC_SUMMARY_EXTRA3 = 'For details, open Settings → ';

    STR_BLOCKED_CODEC = 'Codec support and blocked codecs';
    STR_BLOCKED_CODEC_SUMMARY = 'Review the codecs your device supports and choose which ones the player can use.';

    STR_CODEC_DIALOG_SUMMARY_1 = 'View the AVC (H.264), HEVC (H.265), and AV1 decoders available on your device.';

    STR_CODEC_DIALOG_SUMMARY_2 =
        'Software decoders (OMX.google) are disabled by default when a hardware decoder is available. If playback fails, try a different decoder.';

    STR_CODEC_DIALOG_SUMMARY_3 = 'Keep at least one decoder enabled for each video format.';

    STR_SPEED_ADJUST = 'Catch up during low-latency playback';
    STR_SPEED_ADJUST_SUMMARY =
        'Adjust playback speed by 1% to stay close to the target latency. You may hear a slight change in the audio.';

    STR_SW_CODEC = 'Software codec';
    STR_HW_CODEC = 'Hardware codec';

    STR_LOAD_ALL_LANG = 'Show all languages when no results are available';
    STR_LOAD_ALL_LANG_SUMMARY =
        'If your preferred language has no results, show content in all languages. This applies only to supported screens.';
    STR_LOAD_ALL_LANG_WARNING = 'No results for this language. Showing all languages.';

    STR_DISABLE_SHARED_CHAT = 'Disable shared chat';
    STR_DISABLE_SHARED_CHAT_SUMMARY = 'Show only messages from the stream you opened.';

    STR_BACKUP_ACCOUNT_REMOVE = 'Remove Google Drive account';
    STR_BACKUP_ACCOUNT_ADD = 'Add Google Drive account for backup';
    STR_BACKUP_ACCOUNT_ADD_SUMMARY = 'Connect your Google Drive account to see available backups.';
    STR_BACKUP_ACCOUNT_DIALOG_TITLE = 'Connect Google Drive';

    STR_BACKUP_ACCOUNT_DIALOG_BODY = 'Connecting to Google Drive…';
    STR_BACKUP_ACCOUNT_DIALOG_CODE_FAIL = 'Access denied';
    STR_BACKUP_ACCOUNT_DIALOG_CODE_SUCCESS = 'Access granted. Verifying your account…';

    STR_BACKUP_ACCOUNT_DIALOG_CODE_SUCCESS_END = 'Restoring your backup. This window will close automatically.';
    STR_BACKUP_NO_BACKUP_FOUND = 'No previous backup found. Your first backup is ready.';
    STR_BACKUP_ACCOUNT_REFRESH_ERROR = 'Google Drive access was lost. Reconnect your account to resume backups.';

    STR_BACKUP_SIZE = 'Backup size:';
    STR_BACKUP_NAME = 'Backup name:';
    STR_BACKUP_SYNC = 'Sync, backup, and restore';
    STR_BACKUP_SYNC_SUMMARY =
        'The app will be able to view, create, edit, and delete only the specific Google Drive files it creates, it will NOT be able to view, modify, or delete any other files in your Google Drive.' +
        '<br><br>' +
        'It will also be able to read your email address and profile image to display the currently active account, This information will only be displayed and will NOT be modified.';

    STR_BACKUP_USER_INFO = '(accounts, history, blocked items, and settings)';

    STR_BACKUP_SYNC_USER = 'Sync users';
    STR_BACKUP_SYNC_HISTORY = 'Sync watch history and blocked items.';
    STR_BACKUP_SYNC_SETTINGS = 'Sync settings';
    STR_BACKUP_RESTORE_USER = 'Restore users';
    STR_BACKUP_RESTORE_HISTORY = 'Restore watch history and blocked items.';
    STR_BACKUP_RESTORE_SETTINGS = 'Restore settings';
    STR_BACKUP_RESTORE_SUMMARY = 'If you experience issues after restoring, try clearing the app data and restoring with one option skipped.';

    STR_BACKUP_SYNC_SETTINGS_SUMMARY =
        'All devices share one set of settings. Changes take effect the next time you open the app on each device.';
    STR_BACKUP_SYNC_RESTORE = 'Backup found';
    STR_BACKUP_SYNC_RESTORE_SUMMARY = 'Backup found. Choose what to restore, then press Back or OK to confirm.';
    STR_BACKUP_SYNC_RESTORE_SUCCESS = 'Backup restored.';
    STR_BACKUP_RESTORE_FAIL = 'Unable to restore the backup. Try again.';

    STR_BACKUP_ENABLE = 'Enable backups';
    STR_BACKUP_ENABLE_SUMMARY = 'Back up your data ' + STR_BACKUP_USER_INFO;

    STR_BACKUP_SYNC_ENABLE = 'Sync across devices';
    STR_BACKUP_SYNC_ENABLE_SUMMARY =
        'Sync the options below across devices that use the same Google Drive account. Sync may slow startup slightly. If you use only one device, you can leave it off. To continue watching elsewhere, press Home on this device. Fully close the app on the other device before reopening it.';
}
