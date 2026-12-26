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
/* Modified for STTV Expressive by Paowee on 2026-12-19. */

//Variable initialization
var ChannelContent_cursorY = 0;
var ChannelContent_cursorX = 0;
var ChannelContent_isoffline = false;
var ChannelContent_UserChannels = false;
var ChannelContent_TargetId;
var ChannelContent_status = false;
var ChannelContent_lastselectedChannel = '';
var ChannelContent_responseText = null;
var ChannelContent_selectedChannelViews = '';
var ChannelContent_selectedChannelFollower = '';
var ChannelContent_description = '';
var ChannelContent_ChannelValue = {};
var ChannelContent_ChannelValueIsset = false;
var ChannelContent_offline_image = null;
var ChannelContent_profile_banner = '';
var ChannelContent_KeyEnterID;
var ChannelContent_clear = false;
var ChannelContent_DataObj;
var ChannelContent_Lang = '';
var ChannelContent_Ids = ['_ChannelContent_cell_0_1_img', '_ChannelContent_since_'];
var ChannelContent_enable_mature;
var ChannelContent_allowMature;
//Variable initialization end

function ChannelContent_init() {
    Main_values.Main_CenterLablesVectorPos = 1;
    Main_values.Main_Go = Main_ChannelContent;

    if (ChannelContent_ChannelValueIsset && !Main_values.Search_isSearching && Main_values.Main_selectedChannel_id) {
        ChannelContent_RestoreChannelValue();
    }

    if (ChannelContent_lastselectedChannel !== Main_values.Main_selectedChannel) {
        ChannelContent_status = false;
    }

    Main_cleanTopLabel();
    Main_CounterDialogRst();
    Main_innerHTML('label_last_refresh', '');
    if (Main_isScene1DocVisible()) Main_addEventListener('keydown', ChannelContent_handleKeyDown);
    AddCode_PlayRequest = false;

    ScreensObj_SetTopLable(Main_values.Main_selectedChannelDisplayname);

    if (Main_values.Main_BeforeChannel === Main_UserChannels || Main_values.My_channel) {
        Sidepannel_Sidepannel_Pos = Main_values.My_channel ? 7 : 6;
        Sidepannel_SetUserLabels();
        Sidepannel_SetTopOpacity(Main_values.Main_Go);
    }

    if (Main_CheckAccessibilityVisible()) Main_CheckAccessibilitySet();
    else if (
        ChannelContent_status &&
        Main_A_equals_B(ChannelContent_Lang, Settings_AppLang) &&
        ChannelContent_enable_mature === Settings_value.enable_mature.defaultValue
    ) {
        Main_YRst(ChannelContent_cursorY);
        Main_ShowElement('channel_content_scroll');
        ChannelContent_checkUser();
        ChannelContent_removeAllFollowFocus();
        ChannelContent_addFocus();
        Main_SaveValuesWithTimeout();
    } else ChannelContent_StartLoad();
}

function ChannelContent_exit() {
    Main_clearTimeout(ChannelContent_KeyEnterID);
    Main_removeEventListener('keyup', ChannelContent_handleKeyUp);
    window.removeEventListener('blur', ChannelContent_handleKeyUpClear);
    Main_RestoreTopLabel();
    Main_removeEventListener('keydown', ChannelContent_handleKeyDown);
    Main_HideElement('channel_content_scroll');
    Main_values.My_channel = false;
    ChannelContent_removeFocus();
}

function ChannelContent_StartLoad() {
    ScreensObj_SetTopLable(Main_values.Main_selectedChannelDisplayname);
    Main_innerHTML('label_last_refresh', '');
    Main_HideElement('channel_content_scroll');
    ChannelContent_offline_image = null;
    Main_showLoadDialog();
    Main_HideWarningDialog();
    ChannelContent_lastselectedChannel = Main_values.Main_selectedChannel;
    ChannelContent_status = false;
    ChannelContent_isoffline = false;

    ChannelContent_enable_mature = Settings_value.enable_mature.defaultValue;
    //always allow here as ChannelContent_createCellOffline will update
    ChannelContent_allowMature = true;

    ChannelContent_cursorX = 0;
    ChannelContent_cursorY = 0;
    ChannelContent_DataObj = null;
    ChannelContent_TargetId = undefined;
    Main_FirstLoad = true;
    ChannelContent_Lang = Settings_AppLang;
    ChannelContent_loadDataRequest();
}

function ChannelContent_loadDataRequest() {
    var theUrl =
        Main_helix_api + 'streams?user_id=' + (ChannelContent_TargetId !== undefined ? ChannelContent_TargetId : Main_values.Main_selectedChannel_id);

    BaseXmlHttpGet(theUrl, ChannelContent_loadDataRequestSuccess, ChannelContent_loadDataError, null, 0, true);
}

function ChannelContent_loadDataRequestSuccess(response) {
    var obj = JSON.parse(response);

    if (obj && obj.data && obj.data.length) {
        ChannelContent_responseText = obj.data;
        ChannelContent_GetStreamerInfo();
    } else {
        ChannelContent_loadDataError();
    }
}

function ChannelContent_loadDataError() {
    ChannelContent_responseText = null;
    ChannelContent_GetStreamerInfo();
}

function ChannelContent_GetStreamerInfo() {
    var theUrl = Main_helix_api + 'users?id=' + Main_values.Main_selectedChannel_id;

    BaseXmlHttpGet(theUrl, ChannelContent_GetStreamerInfoSuccess, ChannelContent_GetStreamerInfoError, null, 0, true);
}

function ChannelContent_GetStreamerInfoSuccess(responseText) {
    var obj = JSON.parse(responseText);
    if (obj && obj.data && obj.data.length) {
        var channel = obj.data[0];
        ChannelContent_offline_image = channel.offline_image_url;
        //ChannelContent_profile_banner = channel.profile_banner ? channel.profile_banner : IMG_404_BANNER;
        //ChannelContent_selectedChannelViews = channel.view_count;
        //ChannelContent_selectedChannelFollower = channel.followers;
        ChannelContent_description = channel.description;
        Main_values.Main_selectedChannelLogo = channel.profile_image_url;
        Main_values.Main_selectedChannelPartner = channel.broadcaster_type === 'partner';

        ChannelContent_BannerFollowers();
    } else {
        ChannelContent_GetStreamerInfoError();
    }
}
var ChannelContent_BannerFollowersPost = '{"query":"{user(login: \\"%x\\") {bannerImageURL, followers(){totalCount}}}"}';
function ChannelContent_BannerFollowers() {
    FullxmlHttpGet(
        PlayClip_BaseUrl,
        Play_base_backup_headers_Array,
        ChannelContent_BannerFollowersResult,
        noop_fun,
        0,
        PlayClip_loadVodOffsetStartVodId,
        'POST', //Method, null for get
        ChannelContent_BannerFollowersPost.replace('%x', Main_values.Main_selectedChannel)
    );
}

function ChannelContent_BannerFollowersResult(responseObj) {
    if (responseObj.status === 200) {
        var obj = JSON.parse(responseObj.responseText);

        if (obj.data && obj.data.user) {
            ChannelContent_profile_banner = obj.data.user.bannerImageURL ? obj.data.user.bannerImageURL : IMG_404_BANNER;
            ChannelContent_selectedChannelFollower =
                obj.data.user.followers && obj.data.user.followers.totalCount ? obj.data.user.followers.totalCount : '';
        }
    }

    ChannelContent_loadDataSuccess();
}

function ChannelContent_GetStreamerInfoError() {
    ChannelContent_offline_image = null;
    ChannelContent_profile_banner = IMG_404_BANNER;
    ChannelContent_selectedChannelViews = '';
    ChannelContent_selectedChannelFollower = '';
    ChannelContent_description = '';
    Main_values.Main_selectedChannelLogo = IMG_404_LOGO;
    ChannelContent_loadDataSuccess();
}

function ChannelContent_setFollow() {
    if (AddCode_IsFollowing) {
        Main_innerHTML(
            'channel_content_titley_2',
            '<i class="icon-heart" style="color: #6441a4; font-size: 100%;"></i>' + STR_SPACE_HTML + STR_SPACE_HTML + STR_FOLLOWING
        );
    } else {
        Main_innerHTML(
            'channel_content_titley_2',
            '<i class="icon-heart-o" style="color: #FFFFFF; font-size: 100%; "></i>' +
                STR_SPACE_HTML +
                STR_SPACE_HTML +
                (AddUser_UserIsSet() ? STR_FOLLOW : STR_NOKEY)
        );
    }
}

function ChannelContent_loadDataSuccess() {
    Main_innerHTML(
        'channel_content_thumbdiv0_1',
        '<img class="stream_img_channel_logo" alt="" src="' +
            Main_values.Main_selectedChannelLogo.replace('300x300', '600x600') +
            '" onerror="this.onerror=null;this.src=\'' +
            IMG_404_LOGO +
            '\';">'
    );

    Main_innerHTML(
        'channel_content_img0_1',
        '<img class="stream_img_channel" alt="" src="' +
            ChannelContent_profile_banner +
            '" onerror="this.onerror=null;this.src=\'' +
            IMG_404_BANNER +
            '\';">'
    );

    var streamer_bio = Main_values.Main_selectedChannelDisplayname;

    streamer_bio += Main_values.Main_selectedChannelPartner
        ? STR_SPACE_HTML +
          STR_SPACE_HTML +
          '<img style="display: inline-block; width: 2ch; vertical-align: middle;" alt="" src="' +
          IMG_PARTNER +
          '">'
        : '';

    streamer_bio +=
        ChannelContent_selectedChannelViews !== ''
            ? STR_BR + Main_formatNumber(ChannelContent_selectedChannelViews) + Main_GetViewsStrings(ChannelContent_selectedChannelViews)
            : '';

    streamer_bio +=
        ChannelContent_selectedChannelFollower !== ''
            ? STR_BR +
              Main_formatNumber(ChannelContent_selectedChannelFollower) +
              (ChannelContent_selectedChannelFollower === 1 ? STR_FOLLOWER : STR_FOLLOWERS)
            : '';

    streamer_bio += ChannelContent_description !== '' ? STR_BR + STR_BR + STR_ABOUT + ':' + STR_BR + twemoji.parse(ChannelContent_description) : '';

    Main_innerHTML('channel_content_infodiv0_1', streamer_bio);

    var allowMature = ChannelContent_responseText ? ScreensObj_CheckIsMature(ChannelContent_responseText[0]) : true;

    if (ChannelContent_responseText && allowMature) {
        var stream = ChannelContent_responseText[0];

        if (ChannelContent_TargetId !== undefined) {
            stream.user_name = stream.user_name + STR_USER_HOSTED_BY + Main_values.Main_selectedChannelDisplayname;
        }

        ChannelContent_createCell(ScreensObj_LiveCellArray(stream));

        ChannelContent_cursorX = 1;
    } else ChannelContent_createCellOffline(allowMature);

    ChannelContent_loadDataSuccessFinish();
}

function ChannelContent_createCell(valuesArray) {
    var ishosting = ChannelContent_TargetId !== undefined;

    ChannelContent_DataObj = valuesArray;

    Main_innerHTML(
        'channel_content_thumbdiv0_0',
        '<div class="stream_thumbnail_live_img"><img id="' +
            Main_ChannelContent +
            ChannelContent_Ids[0] +
            '" class="stream_img" alt="" src="' +
            valuesArray[0].replace('{width}x{height}', Main_VideoSize) +
            Main_randomImg +
            '" onerror="this.onerror=null;this.src=\'' +
            IMG_404_VIDEO +
            '\';"></div><div class="stream_thumbnail_live_text_holder"><div class="stream_text_holder"><div id="channel_content_cell0_3" style="line-height: 1.6ch;"><div class="stream_info_live_name" style="width:' +
            (ishosting ? 99 : 66) +
            '%; display: inline-block;">' +
            '<i class="icon-' +
            (valuesArray[8] ? 'refresh' : 'circle') +
            ' live_icon strokedeline" style="color: ' +
            (valuesArray[8] ? '#FFFFFF' : ishosting ? '#FED000' : 'red') +
            ';"></i> ' +
            valuesArray[1] +
            '</div><div class="stream_info_live" style="width:' +
            (ishosting ? 0 : 33) +
            '%; float: right; text-align: right; display: inline-block;">' +
            (ishosting ? '' : Main_LanguageBadge(valuesArray[5])) +
            '</div></div>' +
            '<div class="stream_info_live_title">' +
            twemoji.parse(valuesArray[2]) +
            '</div>' +
            '<div id="channel_content_cell0_5" class="stream_info_live">' +
            (valuesArray[3] !== '' ? STR_PLAYING + valuesArray[3] : '') +
            '</div>' +
            '<div class="stream_info_live">' +
            valuesArray[4] + STR_SPACE_HTML + Main_GetViewerStrings(valuesArray[13]) +
            '</div></div></div>'
    );
}

function ChannelContent_createCellOffline(allowMature) {
    ChannelContent_isoffline = true;
    ChannelContent_allowMature = allowMature;
    var offlineString =
        '<div class="stream_info_live">' + STR_CH_IS_OFFLINE + '</div><div class="stream_info_live_title">' + STR_OPEN_CHAT + '</div>';

    Main_innerHTML(
        'channel_content_thumbdiv0_0',
        '<div class="stream_thumbnail_live_img"><img id="' +
            Main_ChannelContent +
            ChannelContent_Ids[0] +
            '" class="stream_img" alt="" src="' +
            (ChannelContent_offline_image ? ChannelContent_offline_image + Main_randomImg : IMG_404_VIDEO) +
            '" onerror="this.onerror=null;this.src=\'' +
            IMG_404_VIDEO +
            '\';"></div><div class="stream_thumbnail_live_text_holder"><div class="stream_text_holder channel_offline"><div class="stream_info_live_name">' +
            Main_values.Main_selectedChannelDisplayname +
            '</div>' +
            (ChannelContent_allowMature ? offlineString : STR_MATURE_DISABLED) +
            '</div></div>'
    );
}

function ChannelContent_loadDataSuccessFinish() {
    if (!ChannelContent_status) {
        ChannelContent_status = true;
        Main_ShowElement('channel_content_scroll');
        ChannelContent_cursorY = 1;
        ChannelContent_addFocus();
        Main_HideLoadDialog();
        Main_SaveValues();
    }
    ChannelContent_checkUser();
    Main_FirstLoad = false;
    if (Main_FirstRun) Screens_loadDataSuccessFinishEnd();
}

function ChannelContent_checkUser() {
    if (AddUser_UserIsSet()) {
        AddCode_Channel_id = Main_values.Main_selectedChannel_id;
        AddCode_PlayRequest = false;
        AddCode_CheckFollow();
    } else {
        AddCode_IsFollowing = false;
        ChannelContent_setFollow();
    }
}

function ChannelContent_addFocus() {
    if (ChannelContent_cursorY) {
        Main_AddClass('channel_content_thumbdiv0_0', Main_classThumb);
        ChannelContent_LoadPreview();
    } else ChannelContent_addFocusFollow();
}

function ChannelContent_addFocusFollow() {
    Main_AddClass('channel_content_thumbdivy_' + ChannelContent_cursorX, 'stream_switch_focused');
}

function ChannelContent_removeFocus() {
    if (ChannelContent_cursorY) {
        ChannelContent_CheckIfIsLiveSTop();
        Main_RemoveClass('channel_content_thumbdiv0_0', Main_classThumb);
        Main_RemoveClass(Main_ChannelContent + ChannelContent_Ids[0], 'opacity_zero');
    } else Main_RemoveClass('channel_content_thumbdivy_' + ChannelContent_cursorX, 'stream_switch_focused');
}

function ChannelContent_removeAllFollowFocus() {
    Main_RemoveClass('channel_content_thumbdivy_0', 'stream_switch_focused');
    Main_RemoveClass('channel_content_thumbdivy_1', 'stream_switch_focused');
    Main_RemoveClass('channel_content_thumbdivy_2', 'stream_switch_focused');
}

function ChannelContent_keyEnter() {
    if (!ChannelContent_allowMature) {
        Main_showWarningDialog(STR_MATURE_DISABLED, 2000);
        return;
    }
    if (!ChannelContent_cursorY) {
        if (!ChannelContent_cursorX) {
            Main_removeEventListener('keydown', ChannelContent_handleKeyDown);
            Main_HideElement('channel_content_scroll');
            ChannelContent_removeFocus();
            Main_ready(function () {
                Screens_init(Main_ChannelVod);
            });
        } else if (ChannelContent_cursorX === 1) {
            Main_removeEventListener('keydown', ChannelContent_handleKeyDown);
            Main_HideElement('channel_content_scroll');
            ChannelContent_removeFocus();
            Main_ready(function () {
                Screens_init(Main_ChannelClip);
            });
        } else if (ChannelContent_cursorX === 2) {
            if (AddUser_UserHasToken()) {
                AddCode_PlayRequest = false;
                AddCode_Channel_id = Main_values.Main_selectedChannel_id;
                if (AddCode_IsFollowing) AddCode_UnFollow();
                else AddCode_Follow();
            } else {
                Main_showWarningDialog(STR_NOKEY_WARN, 2000);
            }
        }
    } else {
        Main_removeEventListener('keydown', ChannelContent_handleKeyDown);
        Main_HideElement('channel_content_scroll');

        if (ChannelContent_isoffline) {
            Play_SetSceneBackground(ChannelContent_offline_image ? ChannelContent_offline_image : null);

            Play_data.data = [
                null, //0
                Main_values.Main_selectedChannelDisplayname, //1
                STR_SPACE_HTML, //2
                '', //3
                '', //4
                '', //5
                Main_values.Main_selectedChannel, //6
                '', //7 broadcast id
                false, //8
                Main_values.Main_selectedChannelLogo, //9
                Main_values.Main_selectedChannelPartner, //10
                '', //11
                0, //12
                0, //13
                Main_values.Main_selectedChannel_id //14
            ];
            Play_data.isHost = false;
            Main_values.Play_isHost = false;

            Main_hideScene1Doc();
            Main_PlayHandleKeyDown();
            Main_showScene2Doc();
            Play_hidePanel();
            Play_Start(true);
        } else if (ChannelContent_DataObj) {
            Main_values_Play_data = Main_Slice(ChannelContent_DataObj);

            Play_data.data = Main_values_Play_data;
            Main_values.Play_isHost = Main_A_includes_B(Play_data.data[1], STR_USER_HOSTED_BY);

            if (Main_values.Play_isHost) {
                Play_data.DisplayNameHost = Play_data.data[1];
                Play_data.data[1] = Play_data.DisplayNameHost.split(STR_USER_HOSTED_BY)[0];
                Play_data.data[14] = ChannelContent_TargetId;
            } else Play_data.data[14] = Main_values.Main_selectedChannel_id;

            Main_openStream();
        }
    }
}

function ChannelContent_SetChannelValue() {
    ChannelContent_ChannelValue = {
        'Main_values.Main_selectedChannel_id': Main_values.Main_selectedChannel_id,
        'Main_values.Main_selectedChannelLogo': Main_values.Main_selectedChannelLogo,
        'Main_values.Main_selectedChannel': Main_values.Main_selectedChannel,
        'Main_values.Main_selectedChannelDisplayname': Main_values.Main_selectedChannelDisplayname,
        ChannelContent_UserChannels: ChannelContent_UserChannels,
        'Main_values.Main_BeforeChannel': Main_values.Main_BeforeChannel
    };
}

function ChannelContent_RestoreChannelValue() {
    Main_values.Main_selectedChannel_id = Main_values.Main_selectedChannel_id;
    Main_values.Main_selectedChannelLogo = Main_values.Main_selectedChannelLogo;
    Main_values.Main_selectedChannel = Main_values.Main_selectedChannel;
    Main_values.Main_selectedChannelDisplayname = Main_values.Main_selectedChannelDisplayname;
    ChannelContent_UserChannels = ChannelContent_ChannelValue.ChannelContent_UserChannels;
    Main_values.Main_BeforeChannel = Main_values.Main_BeforeChannel;
    ChannelContent_ChannelValue = {};
    ChannelContent_ChannelValueIsset = false;
}

function ChannelContent_handleKeyUp(e) {
    if (e.keyCode === KEY_UP) {
        ChannelContent_handleKeyUpClear();
        if (!ChannelContent_clear) ChannelContent_keyUpDown();
    }
}

function ChannelContent_handleKeyUpClear() {
    window.removeEventListener('blur', ChannelContent_handleKeyUpClear);
    Main_clearTimeout(ChannelContent_KeyEnterID);
    Main_removeEventListener('keyup', ChannelContent_handleKeyUp);
    Main_addEventListener('keydown', ChannelContent_handleKeyDown);
}

function ChannelContent_keyUpDown() {
    if (!ChannelContent_cursorY) {
        ChannelContent_removeFocus();
        ChannelContent_cursorY = 1;
        ChannelContent_addFocus();
    } else {
        ChannelContent_removeFocus();
        ChannelContent_cursorY = 0;
        ChannelContent_addFocus();
    }
}

function ChannelContent_handleKeyBakc() {
    if (Main_isControlsDialogVisible()) Main_HideControlsDialog();
    else if (Main_isAboutDialogVisible()) Main_HideAboutDialog();
    else {
        ChannelContent_removeFocus();
        Main_removeEventListener('keydown', ChannelContent_handleKeyDown);
        Main_values.Main_Go = Main_values.Main_BeforeChannel;
        Main_values.Main_BeforeChannel = Main_Live;
        ChannelContent_exit();
        Sidepannel_SetDefaultLabels();
        Main_values.Main_selectedChannel_id = '';
        if (Users_ChannelOrigin && [Main_ChannelContent, Main_ChannelVod, Main_ChannelClip].indexOf(Main_values.Main_Go) !== -1) {
            Main_values.Main_selectedChannel_id = Users_ChannelOrigin.id;
            Main_values.Main_selectedChannel = Users_ChannelOrigin.name;
            Main_values.Main_selectedChannelDisplayname = Users_ChannelOrigin.display;
            Main_values.Main_selectedChannelLogo = Users_ChannelOrigin.logo;
            Main_values.Main_BeforeChannel = Users_ChannelOrigin.before;
            Main_values.My_channel = Users_ChannelOrigin.own;
            ChannelContent_UserChannels = Users_ChannelOrigin.followed;
        }
        Users_ChannelOrigin = null;
        Main_SwitchScreen();
    }
}

function ChannelContent_handleKeyDown(event) {
    if (Main_FirstLoad || Main_CantClick()) return;

    Main_keyClickDelayStart();

    switch (event.keyCode) {
        case KEY_KEYBOARD_BACKSPACE:
        case KEY_RETURN:
            ChannelContent_handleKeyBakc();
            break;
        case KEY_LEFT:
            if (!ChannelContent_cursorY && ChannelContent_cursorX) {
                ChannelContent_removeFocus();
                ChannelContent_cursorX--;
                if (ChannelContent_cursorX < 0) ChannelContent_cursorX = 2;
                ChannelContent_addFocus();
            } else {
                ChannelContent_removeFocus();
                Sidepannel_Start(ChannelContent_handleKeyDown);
            }
            break;
        case KEY_RIGHT:
            if (!ChannelContent_cursorY) {
                ChannelContent_removeFocus();
                ChannelContent_cursorX++;
                if (ChannelContent_cursorX > 2) ChannelContent_cursorX = 0;
                ChannelContent_addFocus();
            }
            break;
        case KEY_UP:
            if (event.repeat) break;
            Main_removeEventListener('keydown', ChannelContent_handleKeyDown);
            Main_addEventListener('keyup', ChannelContent_handleKeyUp);
            window.addEventListener('blur', ChannelContent_handleKeyUpClear);
            ChannelContent_clear = false;
            ChannelContent_KeyEnterID = Main_setTimeout(ChannelContent_Refresh, 450, ChannelContent_KeyEnterID);
            break;
        case KEY_DOWN:
            ChannelContent_keyUpDown();
            break;
        case KEY_PAUSE: //key s
        case KEY_6:
            ChannelContent_removeFocus();
            Main_showSettings();
            break;
        case KEY_PLAY:
        case KEY_PLAYPAUSE:
        case KEY_KEYBOARD_SPACE:
        case KEY_ENTER:
            if (!event.repeat) ChannelContent_keyEnter();
            break;
        case KEY_2:
            ChannelContent_Refresh();
            break;
        case KEY_3:
            ChannelContent_removeFocus();
            Sidepannel_Start(ChannelContent_handleKeyDown, AddUser_UserIsSet());
            if (!AddUser_UserIsSet()) {
                Main_showWarningDialog(STR_NOKUSER_WARN, 2000);
            }
            break;
        default:
            break;
    }
}

function ChannelContent_Refresh() {
    ChannelContent_removeFocus();
    Main_ReloadScreen();
}

function ChannelContent_LoadPreview() {
    if (
        !Main_isStopped &&
        !ChannelContent_isoffline &&
        Settings_Obj_default('show_live_player') &&
        Main_isScene1DocVisible() &&
        !Sidepannel_isShowingUserLive() &&
        !Sidepannel_isShowingMenus() &&
        !Settings_isVisible()
    ) {
        if (ChannelContent_DataObj) {
            var obj = Main_Slice(ChannelContent_DataObj);

            if ((!Play_PreviewId || !Main_A_equals_B(obj[14].toString(), Play_PreviewId.toString())) && !Play_PreviewVideoEnded) {
                ChannelContent_LoadPreviewStart(obj);
            } else if (Play_PreviewId) {
                ChannelContent_LoadPreviewRestore();
            }

            Play_PreviewVideoEnded = false;
        }
    }
}

function ChannelContent_LoadPreviewRestore() {
    var img = Main_getElementById(Main_ChannelContent + ChannelContent_Ids[0]);
    var Rect = img.parentElement.getBoundingClientRect();

    OSInterface_ScreenPlayerRestore(Rect.bottom, Rect.right, Rect.left, window.innerHeight, 4, ChannelContent_DataObj, Rect.height);

    if (Main_IsOn_OSInterface) Main_AddClassWithEle(img, 'opacity_zero');
}

function ChannelContent_CheckIfIsLiveSTop(PreventcleanQuailities) {
    Play_ClearPreviewNotice();
    Main_clearTimeout(ChannelContent_LoadPreviewStartId);

    if (Main_IsOn_OSInterface && Play_PreviewId && !PreventcleanQuailities) {
        OSInterface_ClearSidePanelPlayer();
        Play_CheckIfIsLiveCleanEnd();
    }
}

var ChannelContent_LoadPreviewStartId;
function ChannelContent_LoadPreviewStart(obj) {
    ChannelContent_LoadPreviewStartId = Main_setTimeout(
        function () {
            ChannelContent_LoadPreviewRun(obj);
        },
        DefaultPreviewDelay + Settings_PreviewDelay[Settings_Obj_default('show_feed_player_delay')],
        ChannelContent_LoadPreviewStartId
    );
}

function ChannelContent_LoadPreviewRun(obj) {
    Play_CheckIfIsLiveCleanEnd();

    if (!Main_IsOn_OSInterface) {
        return;
    }

    PlayHLS_GetPlayListAsync(true, obj[6], null, Main_ChannelContent, ChannelContent_LoadPreviewResult);
}

function ChannelContent_LoadPreviewResult(StreamData, x) {
    if (
        !Main_isStopped &&
        Main_values.Main_Go === Main_ChannelContent &&
        Main_isScene1DocVisible() &&
        !Sidepannel_isShowingUserLive() &&
        !Sidepannel_isShowingMenus() &&
        !Settings_isVisible() &&
        x === Main_values.Main_Go &&
        ChannelContent_DataObj &&
        Main_A_includes_B(Main_getElementById('channel_content_thumbdiv0_0').className, 'stream_thumbnail_focused')
    ) {
        if (StreamData) {
            StreamData = JSON.parse(StreamData);

            var StreamInfo = Main_Slice(ChannelContent_DataObj);

            if (StreamData.status === 200) {
                Play_PreviewURL = StreamData.url;
                Play_PreviewResponseText = StreamData.responseText;
                Play_PreviewId = StreamInfo[14];

                var img = Main_getElementById(Main_ChannelContent + ChannelContent_Ids[0]);
                var Rect = img.parentElement.getBoundingClientRect();

                OSInterface_StartScreensPlayer(
                    Play_PreviewURL,
                    Play_PreviewResponseText,
                    0,
                    Rect.bottom,
                    Rect.right,
                    Rect.left,
                    window.innerHeight,
                    1,
                    StreamInfo,
                    Rect.height
                );

                Main_AddClassWithEle(img, 'opacity_zero');
            } else {
                ChannelContent_LoadPreviewWarn(
                    StreamData.status === 1 || StreamData.status === 403 ? STR_FORBIDDEN : Play_LiveEnded(),
                    4000
                );
            }
        }
    }
}

function ChannelContent_LoadPreviewWarn(ErrorText, time) {
    Play_CheckIfIsLiveCleanEnd();
    Main_RemoveClass(Main_ChannelContent + ChannelContent_Ids[0], 'opacity_zero');
    Play_ShowPreviewNotice(Main_getElementById(Main_ChannelContent + ChannelContent_Ids[0]), ErrorText, time);
}

function ChannelContent_RestoreThumb(play_data) {
    if (ChannelContent_isoffline) return false;

    if (ChannelContent_cursorY) {
        return Main_A_equals_B(ChannelContent_DataObj[14].toString(), play_data.data[14].toString());
    }

    return false;
}

function ChannelContent_Isfocused() {
    return (
        Main_getElementById(Main_ChannelContent + ChannelContent_Ids[0]) &&
        Main_values.Main_Go === Main_ChannelContent &&
        ChannelContent_cursorY &&
        Main_isScene1DocVisible()
    );
}
