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
var Sidepannel_PosFeed = 0;
var Sidepannel_Sidepannel_Pos = 2;
var Sidepannel_Callback;
var Sidepannel_IsMain = true;

var Sidepannel_OffsetMovelTransform = 1;
var Sidepannel_FixdefaultMargin = 5;
//See en_USLang() for this values
var Sidepannel_MoveldefaultMargin;

var Sidepannel_FixDiv;
var Sidepannel_MovelDiv;
var Sidepannel_ScroolDoc;
var Sidepannel_Html;

var Sidepannel_scenefeed;
var Sidepannel_SidepannelDoc;
var Sidepannel_SidepannelInnerDoc;
var Sidepannel_SidepannelLoadingDialog;
var Sidepannel_UpdateThumbDoc;
var Sidepannel_ThumbDoc;
var Sidepannel_PosCounter;

var Sidepannel_ChangeFocusAnimationFinished = true;
var Sidepannel_ChangeFocusAnimationFast = false;
var Sidepannel_Positions = {};

var Sidepannel_AnimationTimeout = 200; //Same value as side_panel_holder_ani

function Sidepannel_AddFocusMain() {
    if (Sidepannel_Sidepannel_Pos < 10 || Sidepannel_Sidepannel_Pos === 14) Main_AddClass('side_panel_new_' + Sidepannel_Sidepannel_Pos, 'drawer_icon_focus');
    Main_AddClass(
        'side_panel_movel_new_' + Sidepannel_Sidepannel_Pos,
        Sidepannel_Sidepannel_Pos < 10 || Sidepannel_Sidepannel_Pos === 14 ? 'side_panel_new_icons_text' : 'side_panel_new_icons_text_botton'
    );
}

function Sidepannel_RemoveFocusMain() {
    if (Sidepannel_Sidepannel_Pos < 10 || Sidepannel_Sidepannel_Pos === 14) Main_RemoveClass('side_panel_new_' + Sidepannel_Sidepannel_Pos, 'drawer_icon_focus');
    Main_RemoveClass(
        'side_panel_movel_new_' + Sidepannel_Sidepannel_Pos,
        Sidepannel_Sidepannel_Pos < 10 || Sidepannel_Sidepannel_Pos === 14 ? 'side_panel_new_icons_text' : 'side_panel_new_icons_text_botton'
    );
}

function Sidepannel_AddFocusLiveFeed(skipAnimation) {
    var size = Sidepannel_GetSize();

    if (size) {
        Main_AddClass(UserLiveFeed_side_ids[0] + Sidepannel_PosFeed, 'side_panel_div_focused');
        Sidepannel_Scroll(skipAnimation);
        Sidepannel_UpdateThumb();
        Main_values.UserSidePannel_LastPositionId = UserLiveFeed_DataObj[UserLiveFeedobj_UserLivePos][Sidepannel_PosFeed][14];

        Main_textContentWithEle(Sidepannel_PosCounter, Sidepannel_PosFeed + 1 + '/' + size);
    } else {
        if (!UserLiveFeed_loadingData[UserLiveFeedobj_UserLivePos]) {
            Main_getElementById('side_panel_warn').style.display = 'inline-block';
        }

        Main_AddClassWithEle(Sidepannel_ThumbDoc, 'opacity_zero');

        if (Sidepannel_isShowingUserLive()) {
            Sidepannel_CheckIfIsLiveSTop();
        }

        Main_textContentWithEle(Sidepannel_PosCounter, '');
    }

    Main_SaveValuesWithTimeout();
}

function Sidepannel_RemoveFocusFeed(PreventCleanQualities) {
    Sidepannel_CheckIfIsLiveSTop(PreventCleanQualities);

    if (Sidepannel_ObjNotNull() && !UserLiveFeed_loadingData[UserLiveFeedobj_UserLivePos]) {
        Main_RemoveClass(UserLiveFeed_side_ids[0] + Sidepannel_PosFeed, 'side_panel_div_focused');
    }
}

function Sidepannel_FindClosest() {
    if (UserLiveFeed_DataObj[UserLiveFeedobj_UserLivePos][Main_values.UserSidePannel_LastPosition]) {
        Sidepannel_PosFeed = Main_values.UserSidePannel_LastPosition;
    } else if (Sidepannel_GetSize()) {
        var i = Main_values.UserSidePannel_LastPosition;

        for (i; i >= 0; i--) {
            if (UserLiveFeed_DataObj[UserLiveFeedobj_UserLivePos][i]) {
                Sidepannel_PosFeed = i;
                break;
            }
        }
    }
}

function Sidepannel_isShowingUserLive() {
    return Sidepannel_isShowingUserLiveSide() && Main_isScene1DocVisible();
}

function Sidepannel_isShowingUserLiveSide() {
    return !Sidepannel_IsMain && !Main_A_includes_B(Sidepannel_SidepannelDoc.className, 'side_panel_hide');
}

function Sidepannel_GetObj() {
    return Sidepannel_GetObjPos(Sidepannel_PosFeed);
}

function Sidepannel_GetObjPos(pos) {
    return Main_Slice(UserLiveFeed_DataObj[UserLiveFeedobj_UserLivePos][pos]);
}

function Sidepannel_ObjNotNull() {
    return Sidepannel_ObjNotNullPos(Sidepannel_PosFeed);
}

function Sidepannel_ObjNotNullPos(Pos) {
    return Boolean(UserLiveFeed_DataObj[UserLiveFeedobj_UserLivePos][Pos] && !UserLiveFeed_DataObj[UserLiveFeedobj_UserLivePos][0].image);
}

var Sidepannel_UpdateThumbDivName;
var Sidepannel_UpdateThumbDivQuality;
var Sidepannel_UpdateThumbDivTitle;
var Sidepannel_UpdateThumbDivGame;
var Sidepannel_UpdateThumbDivViews;
var Sidepannel_UpdateThumbDivThumb;

function Sidepannel_UpdateThumbDiv() {
    if (Sidepannel_ObjNotNull()) {
        var info = Sidepannel_GetObj();

        Sidepannel_UpdateThumbDoc.onerror = function () {
            this.onerror = null;
            this.src = IMG_404_VIDEO;
        };
        Sidepannel_UpdateThumbDoc.src = info[0].replace('{width}x{height}', Main_SidePannelSize) + Main_randomImg;

        Main_innerHTMLWithEle(Sidepannel_UpdateThumbDivName, Sidepannel_partnerIcon(Main_ReplaceLargeFont(info[1]), info[10], info[8]));
        Main_innerHTMLWithEle(Sidepannel_UpdateThumbDivQuality, Main_LanguageBadge(info[5]));
        Main_innerHTMLWithEle(Sidepannel_UpdateThumbDivTitle, Main_ReplaceLargeFont(twemoji.parse(info[2])));
        Main_innerHTMLWithEle(Sidepannel_UpdateThumbDivGame, info[3] !== '' ? STR_PLAYING + info[3] : '');
        Main_innerHTMLWithEle(Sidepannel_UpdateThumbDivViews, info[4] + STR_SPACE_HTML + Main_GetViewerStrings(info[13]));
        Play_LoadLogo(Sidepannel_UpdateThumbDivThumb, info[9]);
        Sidepannel_updateThumbInfo(info);
    }
}

function Sidepannel_updateThumbInfo(obj) {
    ScreensObj_getStreamInfo(obj[14], Sidepannel_PosFeed, null, null, null, null, null, Sidepannel_ThumbInfoUpdate, noop_fun);
}

function Sidepannel_ThumbInfoUpdate(obj, checkResult) {
    if (!obj.data.length) {
        return;
    }

    var tempData = ScreensObj_LiveCellArray(obj.data[0]);

    var pos = parseInt(checkResult);

    if (!Sidepannel_ObjNotNullPos(pos)) {
        return;
    }

    var data = Sidepannel_GetObjPos(pos);
    if (data[7] !== tempData[7] || data[14] !== tempData[14]) return;

    // The broadcaster profile can omit the language supplied by the live stream.
    if (!data[5] && tempData[5]) {
        var stream = UserLiveFeed_DataObj[UserLiveFeedobj_UserLivePos][pos];
        stream[5] = tempData[5];
        stream[15] = tempData[15];
        if (pos === Sidepannel_PosFeed) Main_innerHTMLWithEle(Sidepannel_UpdateThumbDivQuality, Main_LanguageBadge(stream[5]));
    }

    if (data[3] !== tempData[3]) {
        Main_innerHTML(UserLiveFeed_side_ids[8] + pos, tempData[3] !== '' ? tempData[3] : '');
    }

    if (data[13] !== tempData[13]) {
        Main_innerHTML(UserLiveFeed_side_ids[12] + pos, tempData[4]);
    }

    if (pos !== Sidepannel_PosFeed) {
        return;
    }

    if (data[13] !== tempData[13]) {
        Main_innerHTMLWithEle(Sidepannel_UpdateThumbDivViews, tempData[4] + STR_SPACE_HTML + Main_GetViewerStrings(tempData[13]));
    }
    if (data[2] !== tempData[2]) {
        Main_innerHTMLWithEle(Sidepannel_UpdateThumbDivTitle, Main_ReplaceLargeFont(twemoji.parse(tempData[2])));
    }
    if (data[3] !== tempData[3]) {
        Main_innerHTMLWithEle(Sidepannel_UpdateThumbDivGame, tempData[3] !== '' ? STR_PLAYING + tempData[3] : '');
    }
}

function Sidepannel_UpdateThumb() {
    Sidepannel_UpdateThumbDiv();

    if (Sidepannel_isShowingUserLive()) {
        Main_RemoveClassWithEle(Sidepannel_ThumbDoc, 'opacity_zero');

        if (!Main_isStopped && Settings_Obj_default('show_side_player')) {
            if (Sidepannel_ObjNotNull()) {
                var ChannelId = UserLiveFeed_DataObj[UserLiveFeedobj_UserLivePos][Sidepannel_PosFeed][14];

                if ((!Play_PreviewId || !Main_A_equals_B(ChannelId, Play_PreviewId)) && !Play_PreviewVideoEnded) {
                    Sidepannel_CheckIfIsLiveStart();
                } else if (Play_PreviewId && Main_IsOn_OSInterface) {
                    Sidepannel_UpdateThumbDoc.src = IMG_404_BANNER;
                }

                Play_PreviewVideoEnded = false;
            }
        }
    }
}

function Sidepannel_CheckIfIsLiveSTop(PreventCleanQualities) {
    Main_clearTimeout(Sidepannel_CheckIfIsLiveStartId);

    if (Main_IsOn_OSInterface && !PreventCleanQualities) {
        OSInterface_ClearSidePanelPlayer();
        Play_CheckIfIsLiveCleanEnd();
    }
    Sidepannel_HideWarningDialog();
}

var Sidepannel_CheckIfIsLiveStartId;
function Sidepannel_CheckIfIsLiveStart() {
    Sidepannel_CheckIfIsLiveStartId = Main_setTimeout(
        function () {
            Sidepannel_CheckIfIsLive();
        },
        DefaultPreviewDelay + Settings_PreviewDelay[Settings_Obj_default('show_feed_player_delay')],
        Sidepannel_CheckIfIsLiveStartId
    );
}

function Sidepannel_CheckIfIsLive() {
    Play_CheckIfIsLiveCleanEnd();

    if (!Main_IsOn_OSInterface) {
        return;
    }

    if (!Main_isStopped && Sidepannel_ObjNotNull() && Sidepannel_isShowingUserLive()) {
        var channel = UserLiveFeed_DataObj[UserLiveFeedobj_UserLivePos][Sidepannel_PosFeed][6];

        PlayHLS_GetPlayListAsync(true, channel, Sidepannel_PosFeed % 100, 0, Sidepannel_CheckIfIsLiveResult);
    }
}

var Sidepannel_PlayerViewSidePanelSet;
function Sidepannel_CheckIfIsLiveResult(StreamData, x, y) {
    //Called by Java

    if (
        !Main_isStopped &&
        Sidepannel_isShowingUserLive() &&
        x === 0 &&
        y === Sidepannel_PosFeed % 100 &&
        !Main_isChangeDialogVisible()
    ) {
        if (StreamData && Sidepannel_ObjNotNull()) {
            StreamData = JSON.parse(StreamData);

            var StreamInfo = Sidepannel_GetObj();

            if (StreamData.status === 200) {
                Play_PreviewURL = StreamData.url;
                Play_PreviewResponseText = StreamData.responseText;
                Play_PreviewId = StreamInfo[14];

                if (!Sidepannel_PlayerViewSidePanelSet) {
                    Sidepannel_SetPlayerViewSidePanel();
                }

                OSInterface_StartSidePanelPlayer(Play_PreviewURL, Play_PreviewResponseText, StreamInfo);

                Sidepannel_UpdateThumbDoc.src = IMG_404_BANNER;
            } else {
                Sidepannel_CheckIfIsLiveWarn(
                    StreamData.status === 1 || StreamData.status === 403
                        ? StreamInfo[1] + STR_SPACE_HTML + STR_LIVE + STR_BR + STR_FORBIDDEN
                        : Play_LiveEnded(StreamInfo[1]),
                    0
                );
            }
        }
    }
}

function Sidepannel_SetPlayerViewSidePanel() {
    var Rect = Sidepannel_UpdateThumbDoc.parentElement.getBoundingClientRect();
    OSInterface_SetPlayerViewSidePanel(Rect.bottom, Rect.right, Rect.left, window.innerHeight);
    Sidepannel_PlayerViewSidePanelSet = true;
}

function Sidepannel_CheckIfIsLiveWarn(ErroText, time) {
    OSInterface_ClearSidePanelPlayer();
    Play_CheckIfIsLiveCleanEnd();
    Sidepannel_UpdateThumbDiv();
    Play_ShowPreviewNotice(Sidepannel_UpdateThumbDoc, ErroText, time);
}

var Sidepannel_showWarningDialogId;
function Sidepannel_showWarningDialog(text, timeout) {
    Main_innerHTML('sidepannel_dialog_warning_text', text);
    Main_ShowElement('sidepannel_dialog_warning');

    if (timeout) {
        Sidepannel_showWarningDialogId = Main_setTimeout(Sidepannel_HideWarningDialog, timeout, Sidepannel_showWarningDialogId);
    }
}

function Sidepannel_HideWarningDialog() {
    Main_clearTimeout(Sidepannel_showWarningDialogId);
    Main_HideElement('sidepannel_dialog_warning');
}

function Sidepannel_partnerIcon(name, partner, isrerun) {
    return (
        '<div id="feed_thumb_partnericon" class="partnericon_div"> ' +
        name +
        STR_SPACE_HTML +
        STR_SPACE_HTML +
        '</div>' +
        (partner
            ? '<img id="feed_thumb_partnerimg" class="partnericon_img" alt="" src="' + IMG_PARTNER + '">' + STR_SPACE_HTML + STR_SPACE_HTML
            : '') +
        '<div id="feed_thumb_partnertext" class="partnericon_text ' +
        (isrerun ? 'badge_idle' : 'badge_live') +
        '">' +
        (isrerun ? STR_RERUN : STR_LIVE) +
        '</div>'
    );
}

function Sidepannel_PreloadImgs() {
    if (!Sidepannel_isShowingUserLive()) return;

    if (UserLiveFeed_PreloadImgs[Sidepannel_PosFeed]) {
        Main_ImageLoaderWorker.postMessage(
            UserLiveFeed_PreloadImgs[Sidepannel_PosFeed].replace('{width}x{height}', Main_SidePannelSize) + Main_randomImg
        );
    }
    UserLiveFeed_PreloadImgs.splice(Sidepannel_PosFeed, 1);

    var i = 0,
        len = UserLiveFeed_PreloadImgs.length;
    for (i; i < len; i++) {
        Main_ImageLoaderWorker.postMessage(UserLiveFeed_PreloadImgs[i].replace('{width}x{height}', Main_SidePannelSize) + Main_randomImg);
    }
}

function Sidepannel_GetSize() {
    return Sidepannel_ScroolDoc.getElementsByClassName('side_panel_feed').length;
}

function Sidepannel_KeyEnterUser() {
    if (Sidepannel_Sidepannel_Pos >= 3 && Sidepannel_Sidepannel_Pos <= 6 && !AddUser_UsernameArray[0].access_token) {
        Sidepannel_ShowNoUserWarning();
        return;
    }

    if (Sidepannel_Sidepannel_Pos !== 2 && Sidepannel_Sidepannel_Pos !== 13) Sidepannel_Hide();

    if (Sidepannel_Sidepannel_Pos === 2) {
        Main_values.Sidepannel_IsUser = false;
        Sidepannel_SetDefaultLabels();
        Sidepannel_UnSetTopOpacity();
    } else if (Sidepannel_Sidepannel_Pos === 3) Sidepannel_Go(Main_UserLive);
    else if (Sidepannel_Sidepannel_Pos === 4) Sidepannel_Go(Main_usergames);
    else if (Sidepannel_Sidepannel_Pos === 5) Sidepannel_Go(Main_UserVod);
    else if (Sidepannel_Sidepannel_Pos === 6) Sidepannel_Go(Main_UserChannels);
    else if (Sidepannel_Sidepannel_Pos === 7) {
        Main_values.Main_selectedChannel_id = AddUser_UsernameArray[0].id;
        Main_values.Main_selectedChannelDisplayname = AddUser_UsernameArray[0].display_name
            ? AddUser_UsernameArray[0].display_name
            : AddUser_UsernameArray[0].name;
        Main_values.Main_selectedChannel = AddUser_UsernameArray[0].name;

        Main_values.Main_BeforeChannel = Main_values.Main_Go;
        Main_values.Main_Go = Main_ChannelContent;
        Main_values.Main_BeforeChannelisSet = true;
        AddCode_IsFollowing = false;
        ChannelContent_UserChannels = false;
        Main_ExitCurrent(Main_values.Main_BeforeChannel);
        Main_values.My_channel = true;
        Main_SwitchScreen();
    } else if (Sidepannel_Sidepannel_Pos === 8) {
        Sidepannel_Go(Main_History[Main_values.HistoryPos]);
    } else if (Sidepannel_Sidepannel_Pos === 9) {
        Sidepannel_Go(Main_Blocked);
    } else {
        Sidepannel_KeyEnterBase();
    }
}

function Sidepannel_KeyEnterBase() {
    if (!Sidepannel_Sidepannel_Pos) {
        Main_values.Main_Before = Main_values.Main_Go;
        Main_ExitCurrent(Main_values.Main_Go);
        if (AddUser_UserIsSet()) Users_init();
        else AddUser_init();
    } else if (Sidepannel_Sidepannel_Pos === 1) {
        if (Main_values.Main_Go !== Main_Search) {
            if (
                !Main_values.Search_isSearching &&
                (Main_values.Main_Go === Main_ChannelContent || Main_values.Main_Go === Main_ChannelClip || Main_values.Main_Go === Main_ChannelVod)
            ) {
                ChannelContent_SetChannelValue();
            }

            Main_OpenSearch();
        } else {
            Main_addEventListener('keydown', Sidepannel_Callback);
        }
    } else if (Sidepannel_Sidepannel_Pos === 10) {
        Main_showSettings();
    } else if (Sidepannel_Sidepannel_Pos === 11) {
        Main_showAboutDialog(Sidepannel_Callback, ScreenObj[Main_values.Main_Go].key_controls);
    } else if (Sidepannel_Sidepannel_Pos === 12) {
        Main_showControlsDialog(Sidepannel_Callback, ScreenObj[Main_values.Main_Go].key_controls);
    } else if (Sidepannel_Sidepannel_Pos === 13) {
        Main_showExitDialog();
    }
}

function Sidepannel_KeyEnter() {
    if (Main_HasNativeDialogs() && AddUser_UserIsSet() && (Sidepannel_Sidepannel_Pos === 0 || Sidepannel_Sidepannel_Pos === 2)) {
        Sidepannel_Hide();
        if (Sidepannel_Sidepannel_Pos === 0) Users_NativeAccounts(0);
        else Users_NativeMenu();
        return;
    }
    if (Main_values.Sidepannel_IsUser) {
        Sidepannel_KeyEnterUser();
        return;
    }

    if (Sidepannel_Sidepannel_Pos === 14) {
        Sidepannel_OpenFollowing();
        return;
    }

    if (Sidepannel_Sidepannel_Pos !== 2) {
        Sidepannel_Hide();
    }

    if (Sidepannel_Sidepannel_Pos === 2) {
        if (AddUser_IsUserSet()) {
            Sidepannel_SetUserLabels();
            Sidepannel_UnSetTopOpacity();
        } else {
            Main_showWarningDialog(STR_USER_MENU_NO_USER, 5000);
        }
    } else if (Sidepannel_Sidepannel_Pos === 4) Sidepannel_Go(Main_Live);
    else if (Sidepannel_Sidepannel_Pos === 6) Sidepannel_Go(Main_games);
    else if (Sidepannel_Sidepannel_Pos === 7) Sidepannel_Go(Main_Vod);
    else if (Sidepannel_Sidepannel_Pos === 8) Sidepannel_Go(Main_Clip);
    else Sidepannel_KeyEnterBase();
}

function Sidepannel_Go(GoTo) {
    if (GoTo === Main_values.Main_Go) {
        Main_addEventListener('keydown', Sidepannel_Callback);
        Main_SwitchScreen();
    } else {
        Main_values.Search_isSearching = false;
        Main_values.Main_Before = Main_values.Main_Go;
        Main_values.Main_Go = GoTo;
        Main_ExitCurrent(Main_values.Main_Before);
        Main_SwitchScreen();
    }
}

function Sidepannel_Start(callback, forceFeed) {
    Sidepannel_Callback = callback;
    Main_removeEventListener('keydown', Sidepannel_Callback);
    if (forceFeed) {
        if (AddUser_UserHasToken()) {
            Sidepannel_StartFeed();
        } else {
            Sidepannel_ShowNoUserWarning();
            Sidepannel_StartMain();
        }
    } else Sidepannel_StartMain();
}

function Sidepannel_StartFeed() {
    Main_HideLoadDialog();
    Sidepannel_IsMain = false;
    Main_addEventListener('keydown', Sidepannel_handleKeyDown);

    Main_RemoveClassWithEle(Sidepannel_SidepannelDoc, 'side_panel_hide');
    Main_RemoveClassWithEle(Sidepannel_SidepannelDoc, 'side_panel_hide_full');
    Main_RemoveClassWithEle(Sidepannel_SidepannelInnerDoc, 'side_panel_inner_hide');
    Main_RemoveClassWithEle(Sidepannel_SidepannelLoadingDialog, 'side_panel_dialog_hide');

    Sidepannel_HideMain();
    Main_AddClassWithEle(Main_body, 'following_open');
    Sidepannel_ShowFeed();
}

function Sidepannel_ShowFeed() {
    var ForceRefresh = false;

    Sidepannel_Showscenefeed();

    if (
        UserLiveFeedobj_LiveFeedOldUserName !== AddUser_UsernameArray[0].name ||
        !UserLiveFeed_ObjNotNull(UserLiveFeedobj_UserLivePos) ||
        UserLiveFeed_DataObj[UserLiveFeedobj_UserLivePos][0].image ||
        new Date().getTime() > UserLiveFeed_lastRefresh[UserLiveFeedobj_UserLivePos] + Settings_GetAutoRefreshTimeout() ||
        !Main_A_equals_B(UserLiveFeed_obj[UserLiveFeedobj_UserLivePos].sorting, Settings_value.live_feed_sort.defaultValue) ||
        UserLiveFeed_obj[UserLiveFeedobj_UserLivePos].enable_mature !== Settings_value.enable_mature.defaultValue ||
        !Main_A_equals_B(UserLiveFeed_obj[UserLiveFeedobj_UserLivePos].Lang, Settings_AppLang)
    ) {
        ForceRefresh = true;
    }

    UserLiveFeedobj_LiveFeedOldUserName = AddUser_UsernameArray[0].name;

    if ((ForceRefresh || !UserLiveFeed_status[UserLiveFeedobj_UserLivePos]) && !UserLiveFeed_loadingData[UserLiveFeedobj_UserLivePos]) {
        UserLiveFeed_RefreshLive();
    } else if (Sidepannel_ObjNotNull()) {
        Sidepannel_PreloadImgs();
        Sidepannel_AddFocusLiveFeed(true);
        Sidepannel_SetLastRefresh();
    }
}

function Sidepannel_Showscenefeed() {
    Main_AddClassWithEle(Sidepannel_scenefeed, Screens_SettingDoAnimations ? 'scenefeed_background' : 'scenefeed_background_no_ani');
    Main_RemoveClassWithEle(Sidepannel_scenefeed, 'feed_screen_input');
}

function Sidepannel_Hidecenefeed() {
    Main_RemoveClassWithEle(Main_body, 'following_open');
    Main_RemoveClassWithEle(Sidepannel_scenefeed, Screens_SettingDoAnimations ? 'scenefeed_background' : 'scenefeed_background_no_ani');
    Main_AddClassWithEle(Sidepannel_scenefeed, 'feed_screen_input');
}

function Sidepannel_SetLastRefresh() {
    if (!UserLiveFeed_lastRefresh[UserLiveFeedobj_UserLivePos]) return;

    Sidepannel_SetLastRefreshUpDiv(new Date().getTime() - UserLiveFeed_lastRefresh[UserLiveFeedobj_UserLivePos]);
}

function Sidepannel_SetLastRefreshUpDiv(date) {
    Sidepannel_PosCounter.setAttribute('data-refresh', STR_LAST_REFRESH + Play_timeDay(date));
}

function Sidepannel_UpdateFollowingCount() {
    var pos = UserLiveFeedobj_UserLivePos;
    var ready = AddUser_UserHasToken() && UserLiveFeedobj_LiveFeedOldUserName === AddUser_UsernameArray[0].name &&
        UserLiveFeed_lastRefresh[pos] && !UserLiveFeed_loadingData[pos] && UserLiveFeed_status[pos];
    Main_textContent('drawer_following_count', ready ? String(Sidepannel_GetSize()) : '');
}

function Sidepannel_StartMain(keepFollowing) {
    Sidepannel_UpdateFollowingCount();
    Main_body.style.setProperty('--drawer-shift', (Sidepannel_MovelDiv.offsetWidth - Sidepannel_FixDiv.offsetWidth) + 'px');
    if (!keepFollowing) Sidepannel_Hidecenefeed();
    Sidepannel_IsMain = true;
    Main_AddClassWithEle(Main_body, 'drawer_open');
    Sidepannel_MovelDiv.style.transform = 'translateX(' + Sidepannel_FixdefaultMargin + '%)';
    Sidepannel_FixDiv.style.marginLeft = '';
    Main_addEventListener('keydown', Sidepannel_handleKeyDownMain);
    Sidepannel_AddFocusMain();
}

function Sidepannel_isShowingMenus() {
    return Main_A_equals_B(Sidepannel_MovelDiv.style.transform, 'translateX(' + Sidepannel_FixdefaultMargin + '%)');
}

function Sidepannel_HideMain(hideAll) {
    Main_RemoveClassWithEle(Main_body, 'drawer_open');
    var size = AddUser_UsernameArray[0] ? AddUser_UsernameArray[0].display_name.length : STR_USER_ADD;
    size = size > 11 ? size - 11 : 0;

    if (hideAll) Sidepannel_FixDiv.style.marginLeft = '-' + Sidepannel_FixdefaultMargin + '%';

    var pos = hideAll ? Sidepannel_MovelDiv.offsetWidth : Sidepannel_MovelDiv.offsetWidth - Sidepannel_FixDiv.offsetWidth;

    Sidepannel_MovelDiv.style.transform = 'translateX(-' + (pos / BodyfontSize + Sidepannel_OffsetMovelTransform) + 'em)';
}

function Sidepannel_Hide(PreventCleanQualities) {
    if (!PreventCleanQualities) {
        Sidepannel_HideMain();
        Sidepannel_RemoveFocusMain();
        Sidepannel_FixDiv.style.marginLeft = '';
        Main_AddClassWithEle(Sidepannel_ThumbDoc, 'opacity_zero');
        Sidepannel_Hidecenefeed();
    }
    Sidepannel_HideEle(PreventCleanQualities);

    Main_removeEventListener('keydown', Sidepannel_handleKeyDown);
    Main_removeEventListener('keydown', Sidepannel_handleKeyDownMain);
}

function Sidepannel_HideEle(PreventCleanQualities, full) {
    Sidepannel_ReleaseRefresh();
    Sidepannel_RemoveFocusFeed(PreventCleanQualities);

    if (!PreventCleanQualities) {
        Main_AddClassWithEle(Sidepannel_SidepannelDoc, full ? 'side_panel_hide_full' : 'side_panel_hide');
        Main_AddClassWithEle(Sidepannel_SidepannelInnerDoc, 'side_panel_inner_hide');
        Main_AddClassWithEle(Sidepannel_SidepannelLoadingDialog, 'side_panel_dialog_hide');
    }
}

function Sidepannel_SetTopOpacity(Main_Go) {
    if (Sidepannel_Pos_Screens[Main_Go]) {
        Sidepannel_Sidepannel_Pos = Sidepannel_Pos_Screens[Main_Go];
    }

    if (Main_HasNativeDialogs() && ([Main_UserLive, Main_usergames, Main_UserVod, Main_UserChannels, Main_Blocked].indexOf(Main_Go) !== -1 ||
        Main_History.indexOf(Main_Go) !== -1 || (Main_Go === Main_ChannelContent && Main_values.My_channel))) {
        Sidepannel_Sidepannel_Pos = 2;
    }
    Sidepannel_UnSetTopOpacity();

    if (Sidepannel_Sidepannel_Pos && Sidepannel_Sidepannel_Pos < 10) {
        Main_AddClass('side_panel_new_' + Sidepannel_Sidepannel_Pos, 'side_panel_new_icons_start');
        Main_AddClass('side_panel_movel_new_' + Sidepannel_Sidepannel_Pos, 'side_panel_new_icons_start');
    }
}

var Sidepannel_Pos_Screens = [
    1, //Main_Search 0
    4, //Main_Live 1
    0, //Main_Users 2
    4, //Legacy Front Page links now open Live
    6, //Main_games 4
    7, //Main_Vod 5
    8, //Main_Clip 6
    3, //Main_UserLive 7
    4, //Main_usergames 8
    5, //Main_UserVod 9
    6, //Main_UserChannels 10
    1, // Main_SearchGames 11
    1, // Main_SearchLive 12
    1, // Main_SearchChannels 13
    0, // Main_ChannelContent 14
    0, // Main_ChannelVod 15
    0, // Main_ChannelClip 16
    0, // Main_addUser 17
    0, //Main_aGame 18
    0, //Main_AGameVod 19
    0, //Main_AGameClip 20
    8, //Main_AGameClip 21
    8, //Main_AGameClip 22
    8, //Main_AGameClip 23
    3, //Main_AGameClip 24
    9, //Main_AGameClip 25
    1, // Main_SearchVod 26
    4 // Legacy For You opens Live
];

function Sidepannel_UnSetTopOpacity() {
    for (var i = 1; i < 10; i++) {
        Main_RemoveClass('side_panel_new_' + i, 'side_panel_new_icons_start');
        Main_RemoveClass('side_panel_movel_new_' + i, 'side_panel_new_icons_start');
    }
}

function Sidepannel_SetUserLabels() {
    if (Main_HasNativeDialogs()) {
        Sidepannel_SetDefaultLabels();
        Sidepannel_Sidepannel_Pos = 2;
        return;
    }
    Main_values.Sidepannel_IsUser = true;
    Main_ShowElement('side_panel_movel_new_5');
    Main_ShowElement('side_panel_new_5');
    Main_ShowElement('side_panel_movel_new_3');
    Main_ShowElement('side_panel_new_3');
    Main_HideElement('side_panel_movel_new_14');
    Main_HideElement('side_panel_new_14');

    Main_innerHTML('side_panel_movel_user_text', STR_SPACE_HTML + STR_USER_MENU + STR_SPACE_HTML);
    Main_ShowElement('side_panel_movel_user_text_holder');
    Main_ShowElement('side_panel_movel_new_8');
    Main_ShowElement('side_panel_new_8');
    Main_ShowElement('side_panel_movel_new_9');
    Main_ShowElement('side_panel_new_9');

    Main_ShowElement('side_panel_movel_new_6');
    Main_ShowElement('side_panel_new_6');
    Main_ShowElement('side_panel_movel_new_7');
    Main_ShowElement('side_panel_new_7');

    Main_innerHTML('side_panel_movel_new_3', STR_LIVE);
    Sidepannel_SetIcons('side_panel_new_3', 'play');
    Sidepannel_SetIcons('side_panel_new_8', 'history');
    Main_innerHTML('side_panel_movel_new_2', STR_MAIN_MENU);
    Main_innerHTML('side_panel_movel_new_4', STR_GAMES);
    Main_innerHTML('side_panel_movel_new_5', STR_VIDEOS);
    Main_innerHTML('side_panel_movel_new_6', STR_CHANNELS);
    Main_innerHTML('side_panel_movel_new_7', STR_USER_MY_CHANNEL);
    Main_innerHTML('side_panel_movel_new_8', STR_HISTORY);
    Main_innerHTML('side_panel_movel_new_9', STR_BLOCKED);

    Sidepannel_SetIcons('side_panel_new_2', 'arrow-left', 'font-size: 115%;');
    Sidepannel_SetIcons('side_panel_new_4', 'gamepad', 'font-size: 115%;');
    Sidepannel_SetIcons('side_panel_new_5', 'movie-play');
    Sidepannel_SetIcons('side_panel_new_6', 'filmstrip');
    Sidepannel_SetIcons('side_panel_new_7', 'user', 'font-size: 115%;');
}

function Sidepannel_SetDefaultLabels() {
    if (Main_HasNativeDialogs()) Main_values.Sidepannel_IsUser = false;
    Main_ShowElement('side_panel_movel_new_14');
    Main_ShowElement('side_panel_new_14');
    Main_textContent('drawer_following_label', STR_FOLLOWING);
    if (AddUser_UsernameArray[0]) Sidepannel_SetUserLabel(AddUser_UsernameArray[0].display_name);
    else Sidepannel_SetUserLabel(STR_USER_ADD);

    Main_ShowElement('side_panel_movel_new_8');
    Main_ShowElement('side_panel_new_8');
    Main_HideElement('side_panel_movel_new_9');
    Main_HideElement('side_panel_new_9');
    Main_HideElement('side_panel_movel_new_5');
    Main_HideElement('side_panel_new_5');

    Main_HideElement('side_panel_movel_user_text_holder');

    Main_innerHTML('side_panel_movel_new_1', STR_SEARCH);

    Main_innerHTML('side_panel_movel_new_2', STR_USER_MENU);
    Main_HideElement('side_panel_movel_new_3');
    Main_HideElement('side_panel_new_3');
    Main_innerHTML('side_panel_movel_new_4', STR_LIVE);
    Main_innerHTML('side_panel_movel_new_6', STR_GAMES);
    Main_innerHTML('side_panel_movel_new_7', STR_VIDEOS);
    Main_innerHTML('side_panel_movel_new_8', STR_CLIPS);

    Main_innerHTML('side_panel_movel_new_10', STR_SPACE_HTML + STR_SETTINGS);
    Main_innerHTML('side_panel_movel_new_11', STR_SPACE_HTML + STR_ABOUT);
    Main_innerHTML('side_panel_movel_new_12', STR_SPACE_HTML + STR_CONTROLS);
    Main_innerHTML('side_panel_movel_new_13', STR_SPACE_HTML + STR_EXIT);

    Sidepannel_SetIcons('side_panel_new_1', 'search');
    Main_innerHTML('side_panel_new_2', '<svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" style="vertical-align:sub">' +
        '<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v1c0 .55.45 1 1 1h14c.55 0 1-.45 1-1v-1c0-2.66-5.33-4-8-4z"/></svg>');
    Sidepannel_SetIcons('side_panel_new_4', 'play');
    Sidepannel_SetIcons('side_panel_new_6', 'gamepad', 'font-size: 115%;');
    Sidepannel_SetIcons('side_panel_new_7', 'movie-play');
    Sidepannel_SetIcons('side_panel_new_8', 'movie');
}

function Sidepannel_SetUserLabel(text) {
    Main_innerHTML(
        'side_panel_movel_new_0',
        '<span>' + text + '</span><span class="drawer_account_hint">' + STR_MANAGE_ACCOUNTS + '</span>'
    );
}

function Sidepannel_SetIcons(div, icon, extra_style) {
    if (icon)
        Main_innerHTML(
            div,
            '<i id="icon_' +
                div +
                '" class="icon icon-' +
                icon +
                ' side_panel_new_icons_pad" ' +
                (extra_style ? ' style="' + extra_style + '"' : '') +
                '></i>'
        );
    else Main_textContent(div, '');
}

function Sidepannel_Scroll(skipAnimation) {
    var row = Main_getElementById(UserLiveFeed_side_ids[3] + Sidepannel_PosFeed);
    var viewport = Sidepannel_ScroolDoc.parentElement.clientHeight;
    var last = Math.max(0, Sidepannel_ScroolDoc.scrollHeight - viewport);
    var value = row ? Math.min(last, Math.max(0, row.offsetTop + (row.offsetHeight - viewport) / 2)) : 0;

    if (!skipAnimation && Sidepannel_ChangeFocusAnimationFinished && Screens_SettingDoAnimations && !Sidepannel_ChangeFocusAnimationFast) {
        Sidepannel_ChangeFocusAnimationFinished = false;
        Sidepannel_ChangeFocusAnimationFast = true;

        Sidepannel_ScroolDoc.style.transition = '';

        Main_setTimeout(
            function () {
                Sidepannel_ChangeFocusAnimationFinished = true;
            },
            Sidepannel_AnimationTimeout //Same value as side_panel_holder_ani
        );
    } else {
        if (skipAnimation) Sidepannel_ChangeFocusAnimationFast = false;
        Sidepannel_ScroolDoc.style.transition = 'none';
    }

    Sidepannel_ScroolDoc.style.transform = 'translateY(-' + value / BodyfontSize + 'em)';
}

function Sidepannel_userLiveKeyRight() {
    // Move focus to the drawer without exposing the browsing screen beneath Following.
    Sidepannel_ReleaseRefresh();
    Sidepannel_CheckIfIsLiveSTop();
    if (Sidepannel_ObjNotNull()) {
        Sidepannel_UpdateThumbDoc.src = Sidepannel_GetObj()[0].replace('{width}x{height}', Main_SidePannelSize) + Main_randomImg;
    }
    Main_removeEventListener('keydown', Sidepannel_handleKeyDown);
    Sidepannel_SelectFollowing();
    Sidepannel_StartMain(true);
}

function Sidepannel_userLiveKeyEnter() {
    if (!UserLiveFeed_loadingData[UserLiveFeedobj_UserLivePos] && Sidepannel_ObjNotNull()) {
        Sidepannel_Hide(true);
        Main_values.Play_isHost = false;

        Main_OpenLiveStream(Sidepannel_GetObj(), Sidepannel_PosFeed, UserLiveFeed_side_ids, Sidepannel_handleKeyDown, false, 'Side_Panel');
    }
}

// Keep the timer latched until keyup so Android repeat events cannot start another refresh.
var Sidepannel_RefreshTimer = null;

function Sidepannel_ReleaseRefresh(event) {
    if (event && event.type === 'keyup' && event.keyCode !== KEY_RIGHT) return;
    if (Sidepannel_RefreshTimer === null) return;
    Main_clearTimeout(Sidepannel_RefreshTimer);
    Sidepannel_RefreshTimer = null;
    Main_removeEventListener('keyup', Sidepannel_ReleaseRefresh);
    window.removeEventListener('blur', Sidepannel_ReleaseRefresh);
}

function Sidepannel_HoldRefresh() {
    if (Sidepannel_RefreshTimer !== null) return;
    Main_addEventListener('keyup', Sidepannel_ReleaseRefresh);
    window.addEventListener('blur', Sidepannel_ReleaseRefresh);
    Sidepannel_RefreshTimer = Main_setTimeout(function () {
        if (Sidepannel_isShowingUserLive() && !UserLiveFeed_loadingData[UserLiveFeedobj_UserLivePos]) UserLiveFeed_RefreshLive();
    }, 500);
}

//followed controls
function Sidepannel_handleKeyDown(event) {
    switch (event.keyCode) {
        case KEY_KEYBOARD_BACKSPACE:
        case KEY_RETURN:
        case KEY_LEFT:
            Sidepannel_userLiveKeyRight();
            break;
        case KEY_RIGHT:
            Sidepannel_HoldRefresh();
            break;
        case KEY_3:
            Sidepannel_Hide();
            Main_SwitchScreen();
            break;
        case KEY_2:
            if (!UserLiveFeed_loadingData[UserLiveFeedobj_UserLivePos]) UserLiveFeed_RefreshLive();
            break;
        case KEY_PG_UP:
        case KEY_UP:
            if (Sidepannel_ChangeFocusAnimationFinished && Sidepannel_PosFeed && !UserLiveFeed_loadingData[UserLiveFeedobj_UserLivePos]) {
                Sidepannel_RemoveFocusFeed();
                Sidepannel_PosFeed--;
                Sidepannel_AddFocusLiveFeed();
            }
            break;
        case KEY_PG_DOWN:
        case KEY_DOWN:
            if (
                Sidepannel_ChangeFocusAnimationFinished &&
                Sidepannel_PosFeed < Sidepannel_GetSize() - 1 &&
                !UserLiveFeed_loadingData[UserLiveFeedobj_UserLivePos]
            ) {
                Sidepannel_RemoveFocusFeed();
                Sidepannel_PosFeed++;
                Sidepannel_AddFocusLiveFeed();
            }
            break;
        case KEY_1:
        case KEY_PLAY:
        case KEY_PLAYPAUSE:
        case KEY_KEYBOARD_SPACE:
        case KEY_ENTER:
            Sidepannel_userLiveKeyEnter();
            break;
        case KEY_PAUSE: //key s
        case KEY_6:
            Main_showSettings();
            Sidepannel_Hide();
            break;
        case KEY_A:
        case KEY_7:
            Main_showAboutDialog(Sidepannel_Callback, ScreenObj[Main_values.Main_Go].key_controls);
            Sidepannel_Hide();
            break;
        case KEY_C:
        case KEY_8:
            Main_showControlsDialog(Sidepannel_Callback, ScreenObj[Main_values.Main_Go].key_controls);
            Sidepannel_Hide();
            break;
        case KEY_E:
        case KEY_9:
            Main_showExitDialog();
            Sidepannel_Hide();
            break;
        default:
            break;
    }
}

function Sidepannel_SelectFollowing() {
    if (Main_values.Sidepannel_IsUser) {
        Main_values.Sidepannel_IsUser = false;
        Sidepannel_SetDefaultLabels();
    }
    Sidepannel_Sidepannel_Pos = 14;
}

function Sidepannel_OpenFollowing() {
    if (AddUser_UserHasToken()) {
        Sidepannel_RemoveFocusMain();
        Sidepannel_SelectFollowing();
        Main_removeEventListener('keydown', Sidepannel_handleKeyDownMain);
        Sidepannel_StartFeed();
    } else {
        Sidepannel_ShowNoUserWarning();
    }
}

function Sidepannel_ShowNoUserWarning() {
    Main_showWarningDialog(STR_NOKUSER_WARNING, 5000);
}

// Row 14 sits between the user menu and Live without renumbering screen IDs or the user menu.
function Sidepannel_handleMainKey(down) {
    var order = Main_values.Sidepannel_IsUser
        ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
        : [0, 1, 2, 14, 4, 6, 7, 8, 10, 11, 12, 13];
    var next = order.indexOf(Sidepannel_Sidepannel_Pos) + (down ? 1 : -1);
    if (next < 0 || next >= order.length) return;
    Sidepannel_RemoveFocusMain();
    Sidepannel_Sidepannel_Pos = order[next];
    Sidepannel_AddFocusMain();
}

//menu controls
function Sidepannel_handleKeyDownMain(event) {
    switch (event.keyCode) {
        case KEY_KEYBOARD_BACKSPACE:
        case KEY_RETURN:
        case KEY_RIGHT:
            if (Main_body.classList.contains('following_open') && AddUser_UserHasToken()) {
                Sidepannel_OpenFollowing();
                break;
            }
            Sidepannel_Hide();
            Main_SwitchScreen();
            break;
        case KEY_3:
            Sidepannel_OpenFollowing();
            break;
        case KEY_PG_UP:
        case KEY_UP:
            Sidepannel_handleMainKey(false);
            break;
        case KEY_PG_DOWN:
        case KEY_DOWN:
            Sidepannel_handleMainKey(true);
            break;
        case KEY_1:
        case KEY_PLAY:
        case KEY_PLAYPAUSE:
        case KEY_KEYBOARD_SPACE:
        case KEY_ENTER:
            Sidepannel_KeyEnter();
            break;
        case KEY_PAUSE: //key s
        case KEY_6:
            Main_showSettings();
            Sidepannel_Hide();
            break;
        case KEY_A:
        case KEY_7:
            Main_showAboutDialog(Sidepannel_Callback, ScreenObj[Main_values.Main_Go].key_controls);
            Sidepannel_Hide();
            break;
        case KEY_C:
        case KEY_8:
            Main_showControlsDialog(Sidepannel_Callback, ScreenObj[Main_values.Main_Go].key_controls);
            Sidepannel_Hide();
            break;
        case KEY_E:
        case KEY_9:
            Main_showExitDialog();
            Sidepannel_Hide();
            break;
        default:
            break;
    }
}
