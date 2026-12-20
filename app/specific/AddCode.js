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

//Variable initialization
var AddCode_IsFollowing = false;
var AddCode_IsSub = false;
var AddCode_PlayRequest = false;
var AddCode_Channel_id = '';
//var AddCode_Expires_in_offset = 100;

var AddCode_Scopes = ['chat:edit', 'chat:read', 'user:manage:blocked_users', 'user:read:follows', 'user:read:subscriptions', 'user_follows_edit', 'user_read'];
//Variable initialization end

var checkiko;

function AddCode_AppTokenCheck() {
    var header = [[Main_Authorization, Bearer + AddCode_main_token]];
    if (Main_IsOn_OSInterface) {
        var obj = OSInterface_mMethodUrlHeaders(AddCode_ValidateUrl, DefaultHttpGetTimeout, null, null, 0, JSON.stringify(header));

        if (obj) {
            obj = JSON.parse(obj);

            if (obj) {
                AddCode_AppTokenCheckReady(obj);
                return;
            }
        }
    } else {
        FullxmlHttpGet(AddCode_ValidateUrl, header, AddCode_AppTokenCheckReady, noop_fun, 0, 0, null, null);
    }
}

function AddCode_AppTokenCheckReady(obj) {
    if (obj.status === 200) {
        Main_initWindowsEnd();

        var data = JSON.parse(obj.responseText);

        window.setTimeout(
            function () {
                AddCode_AppToken();
            },
            (parseInt(data.expires_in) - 60) * 1000
        );
    } else {
        AddCode_AppToken(0, Main_initWindowsEnd, Main_initWindowsEnd, 0, true);

        Main_EventToken(obj.status, obj.responseText);
    }
}

function AddCode_AppToken(position, callbackFunc, callbackFuncNOK, key, sync) {
    var url = AddCode_UrlToken + 'client_id=' + AddCode_clientId + '&client_secret=' + AddCode_client_token + '&grant_type=client_credentials';

    //Run in synchronous mode to prevent anything happening until user token is restored
    if (Main_IsOn_OSInterface && sync) {
        AddCode_AppTokenReady(
            position,
            callbackFunc,
            callbackFuncNOK,
            key,
            JSON.parse(OSInterface_mMethodUrlHeaders(url, DefaultHttpGetTimeout, 'POST', null, 0, null))
        );
    } else {
        if (!Main_IsOn_OSInterface) {
            var xmlHttp = new XMLHttpRequest();

            xmlHttp.open('POST', url, true);
            xmlHttp.timeout = DefaultHttpGetTimeout;

            xmlHttp.onreadystatechange = function () {
                if (this.readyState === 4) {
                    //Main_Log('AddCode_AppToken ' + xmlHttp.status);
                    AddCode_AppTokenReady(position, callbackFunc, callbackFuncNOK, key, this);
                }
            };

            xmlHttp.send(null);
        } else {
            OSInterface_BaseXmlHttpGet(
                url,
                DefaultHttpGetTimeout,
                null,
                'POST',
                null,
                'AddCode_AppTokenResult',
                position,
                key,
                callbackFunc ? callbackFunc.name : null,
                callbackFuncNOK ? callbackFuncNOK.name : null
            );
        }
    }
}

function AddCode_AppTokenResult(result, key, callbackSucess, calbackError, position) {
    AddCode_AppTokenReady(
        position,
        eval(callbackSucess), // jshint ignore:line
        eval(calbackError), // jshint ignore:line
        key,
        JSON.parse(result)
    ); // jshint ignore:line
}

function AddCode_AppTokenReady(position, callbackFunc, callbackFuncNOK, key, xmlHttp) {
    if (xmlHttp.status === 200) {
        AddCode_AppTokenSuccess(xmlHttp.responseText, position, callbackFunc, key);
        return;
    }

    AddCode_AppTokenError(callbackFuncNOK, key);
}

function AddCode_AppTokenError(callbackFuncNOK, key) {
    if (callbackFuncNOK) callbackFuncNOK(key);
}

function AddCode_AppTokenSuccess(responseText, position, callbackFunc, key) {
    var response = JSON.parse(responseText);

    if (response) {
        AddCode_main_token = response.access_token;
    }

    OSInterface_setAppToken();
    Main_values.AddCode_main_token = AddCode_main_token;
    HttpGetSetMainHeader();

    if (callbackFunc) callbackFunc(key);

    Main_SaveValues();
}

function AddCode_validateToken(position) {
    var header = [
        [clientIdHeader, AddCode_backup_client_id],
        [Bearer_Header, Bearer + AddUser_UsernameArray[position].access_token]
    ];

    FullxmlHttpGet(AddCode_ValidateUrl, header, AddCode_validateTokenSuccess, noop_fun, position, 0, null, null);
}

function AddCode_validateTokenSuccess(resultObj, position) {
    if (resultObj.status !== 200) {
        AddUser_removeUser(position, true);

        if (!position) {
            AddUser_SaveNewUserRefreshTokens(position);
        }

        Main_SaveValues();

        Main_setTimeout(function () {
            Main_showWarningDialog(STR_USER_TOKEN_ERROR, 5000, false, 'error');
        }, 3500);
    }
}

// function AddCode_CheckTokenStart(position) {
//     if (Main_IsOn_OSInterface && !position) {
//         var obj = OSInterface_mMethodUrlHeaders(
//             AddCode_ValidateUrl,
//             DefaultHttpGetTimeout,
//             null,
//             null,
//             0,
//             JSON.stringify([[Main_Authorization, Main_OAuth + AddUser_UsernameArray[position].access_token]])
//         );

//         if (obj) {
//             obj = JSON.parse(obj);

//             if (obj) {
//                 AddCode_CheckTokenReady(obj, position);
//                 return;
//             }
//         }

//         AddCode_refreshTokens(position, null, null, null, !position); //token expired
//     } else {
//         FullxmlHttpGet(
//             AddCode_ValidateUrl,
//             [[Main_Authorization, Main_OAuth + AddUser_UsernameArray[position].access_token]],
//             AddCode_CheckTokenReady,
//             noop_fun,
//             position,
//             0,
//             null,
//             null
//         );
//     }
// }

// function AddCode_CheckTokenReady(obj, position) {
//     if (obj.status === 200) {
//         AddCode_CheckTokenSuccess(obj.responseText, position);
//     } else {
//         AddCode_refreshTokens(position, null, null, null, !position); //token expired
//     }
// }

// function AddCode_CheckTokenSuccess(responseText, position) {
//     var token = JSON.parse(responseText);

//     if (token.hasOwnProperty('scopes') && !AddCode_TokensCheckScope(token.scopes)) AddCode_requestTokensFailRunning(position);
//     else if (token.hasOwnProperty('expires_in')) {
//         AddUser_UsernameArray[position].expires_in = (parseInt(token.expires_in) - AddCode_Expires_in_offset) * 1000;
//         AddUser_UsernameArray[position].expires_when = new Date().getTime() + AddUser_UsernameArray[position].expires_in;
//         //AddCode_Refreshtimeout(position);
//     }
// }

// function AddCode_Refreshtimeout(position) {
//     if (AddUser_UsernameArray[position].access_token) {
//         AddUser_UsernameArray[position].timeout_id = Main_setTimeout(
//             function () {
//                 AddCode_refreshTokens(position, null, null);
//             },
//             AddUser_UsernameArray[position].expires_in,
//             AddUser_UsernameArray[position].timeout_id
//         );
//     } else Main_clearTimeout(AddUser_UsernameArray[position].timeout_id);

//     //Main_Log('AddCode_Refreshtimeout position ' + position + ' expires_in ' + AddUser_UsernameArray[position].expires_in + ' min ' + (AddUser_UsernameArray[position].expires_in / 60000) + ' plus offset ' + AddCode_Expires_in_offset + ' s');
// }

function AddCode_CheckFollow() {
    AddCode_IsFollowing = false;
    var theUrl = Main_helix_api + 'channels/followed?user_id=' + AddUser_UsernameArray[0].id + '&broadcaster_id=' + AddCode_Channel_id,
        header;

    if (AddUser_UserHasToken()) {
        header = Main_Bearer_User_Headers;
    } else {
        header = Main_Bearer_Headers;
    }

    FullxmlHttpGet(theUrl, header, AddCode_RequestCheckFollowSucess, noop_fun, 0, 0, 'GET', null);
}

function AddCode_RequestCheckFollowSucess(obj) {
    if (obj.status === 200) {
        //yes
        var response = JSON.parse(obj.responseText);

        if (response && response.data.length) {
            AddCode_RequestCheckFollowOK();
        } else {
            AddCode_RequestCheckFollowError();
        }
    } else {
        // no

        AddCode_RequestCheckFollowError();
    }
}

function AddCode_RequestCheckFollowOK() {
    AddCode_IsFollowing = true;
    AddCode_RequestCheckFollowEnd();
}

function AddCode_RequestCheckFollowError() {
    AddCode_IsFollowing = false;
    AddCode_RequestCheckFollowEnd();
}

function AddCode_RequestCheckFollowEnd() {
    if (AddCode_PlayRequest) Play_setFollow();
    else ChannelContent_setFollow();
}

var AddCode_FollowQuery =
    '{"operationName":"FollowButton_FollowUser","variables":{"input":{"disableNotifications":true,"targetID":"%x"}},"extensions":{"persistedQuery":{"version":1,"sha256Hash":"800e7346bdf7e5278a3c1d3f21b2b56e2639928f86815677a7126b093b2fdd08"}}}';

function AddCode_Follow() {
    var header = [
        [clientIdHeader, AddCode_backup_client_id],
        [Bearer_Header, Main_OAuth + AddUser_UsernameArray[0].access_token]
    ];

    FullxmlHttpGet(
        PlayClip_BaseUrl,
        header,
        AddCode_FollowSucess,
        noop_fun,
        0,
        0,
        'POST', //Method, null for get
        AddCode_FollowQuery.replace('%x', AddCode_Channel_id)
    );
}

function AddCode_FollowSucess(obj) {
    if (obj.status === 200) {
        var data = JSON.parse(obj.responseText).data;

        AddCode_IsFollowing = Boolean(data.followUser);
    } else if (obj.status === 401 || obj.status === 403) {
        //token expired

        AddCode_validateToken(0);
    }

    if (AddCode_PlayRequest) {
        Play_setFollow();
        ChatLive_checkFallowSuccessUpdate(obj.responseText, 0);
    } else ChannelContent_setFollow();
}

var AddCode_UnFollowQuery =
    '{"operationName":"FollowButton_UnfollowUser","variables":{"input":{"targetID":"%x"}},"extensions":{"persistedQuery":{"version":1,"sha256Hash":"f7dae976ebf41c755ae2d758546bfd176b4eeb856656098bb40e0a672ca0d880"}}} ';

function AddCode_UnFollow() {
    var header = [
        [clientIdHeader, AddCode_backup_client_id],
        [Bearer_Header, Main_OAuth + AddUser_UsernameArray[0].access_token]
    ];

    FullxmlHttpGet(
        PlayClip_BaseUrl,
        header,
        AddCode_UnFollowSucess,
        noop_fun,
        0,
        0,
        'POST', //Method, null for get
        AddCode_UnFollowQuery.replace('%x', AddCode_Channel_id)
    );
}

function AddCode_UnFollowSucess(obj) {
    if (obj.status === 200) {
        var data = JSON.parse(obj.responseText).data;

        AddCode_IsFollowing = !Boolean(data.unfollowUser);
    } else if (obj.status === 401 || obj.status === 403) {
        //token expired

        AddCode_validateToken(0);
    }

    if (AddCode_PlayRequest) {
        Play_setFollow();
        ChatLive_FollowState[0].follows = false;
    } else ChannelContent_setFollow();
}

function AddCode_CheckSub() {
    AddCode_IsSub = false;

    var theUrl = Main_kraken_api + 'users/' + AddUser_UsernameArray[0].id + '/subscriptions/' + AddCode_Channel_id + Main_TwitchV5Flag_I;

    FullxmlHttpGet(
        theUrl,
        Main_GetHeader(3, Main_OAuth + AddUser_UsernameArray[0].access_token),
        AddCode_CheckSubSucess,
        noop_fun,
        0,
        0,
        'GET',
        null
    );
}

function AddCode_CheckSubSucess(obj) {
    if (obj.status === 200) {
        //success yes user is a SUB

        AddCode_IsSub = true;
        PlayVod_isSub();
    } else if (obj.status === 401 || obj.status === 403) {
        //token expired

        AddCode_validateToken(0);
        PlayVod_isSub();
    } else {
        // internet error
        AddCode_CheckSubSucessFail();
    }
}

function AddCode_CheckSubSucessFail() {
    AddCode_IsSub = false;
    PlayVod_NotSub();
}

var AddCode_redirect_uri = 'https://fgl27.github.io/SmartTwitchTV/release/index.html';
//Get yours app register to get tokens at https://dev.twitch.tv/console
var AddCode_clientId = 'Y2N6anV6ZXNwMGR4eDMxbGRxd3ViMjdqcTRjMjM3'; //public but get yours link above is free
//none public get yours link above is free
var AddCode_main_token;
var AddCode_client_token = 'bmFsejdnYmxhc3l3bzY2cGN5d2lnNzdyNmc5aG9u';
var AddCode_backup_client_id = 'dWU2NjY2cW85ODN0c3g2c28xdDB2bmF3aTIzM3dh';
var Chat_token = 'a2QxdW5iNGIzcTR0NThmd2xwY2J6Y2JubTc2YThmcA==';

var AddCode_Url = 'https://id.twitch.tv/oauth2/';
var AddCode_UrlToken = AddCode_Url + 'token?';
var AddCode_ValidateUrl = AddCode_Url + 'validate';

// Twitch blocks stay separate from local channel/game blocks and Drive backups.
// A complete read proves the token belongs to the active account before any write.
var TwitchBlocks_session, TwitchBlocks_serial = 0, TwitchBlocks_action;

function TwitchBlocks_Start() {
    var user = AddUser_UsernameArray && AddUser_UsernameArray[0], old = TwitchBlocks_session;
    if (old && user && user.id === old.id && user.access_token === old.token) return;
    if (old) Main_clearTimeout(old.timer);
    TwitchBlocks_session = null;
    TwitchBlocks_action = null;
    if (!user || !user.access_token || !/^\d+$/.test(user.id)) return;
    var cache = 'twitchBlocks_' + user.id;
    TwitchBlocks_session = {
        id: user.id, token: user.access_token, cache: cache,
        channels: Main_getItemJson(cache, {}), ready: false, pending: null
    };
    TwitchBlocks_Schedule(3000);
}

function TwitchBlocks_Current() {
    var user = AddUser_UsernameArray[0], session = TwitchBlocks_session;
    return user && session && user.id === session.id && user.access_token === session.token ? session : null;
}

function TwitchBlocks_Schedule(delay) {
    var session = TwitchBlocks_Current();
    if (session) session.timer = Main_setTimeout(TwitchBlocks_Refresh, delay, session.timer);
}

function TwitchBlocks_Refresh() {
    var session = TwitchBlocks_Current();
    if (!session || session.pending || session.denied) return;
    if (document.hidden) {
        TwitchBlocks_Schedule(300000);
        return;
    }
    TwitchBlocks_Request(session, {method: 'GET', channels: {}, cursors: {}, count: 0});
}

function TwitchBlocks_Request(session, request, cursor) {
    var query = request.method === 'GET'
        ? 'broadcaster_id=' + session.id + '&first=100' + (cursor ? '&after=' + encodeURIComponent(cursor) : '')
        : 'target_user_id=' + request.target;
    request.serial = ++TwitchBlocks_serial;
    session.pending = request;
    Main_clearTimeout(session.timer);
    FullxmlHttpGet(Main_helix_api + 'users/blocks?' + query,
        [[clientIdHeader, AddCode_backup_client_id], [Bearer_Header, Bearer + session.token]],
        TwitchBlocks_Result, noop_fun, request.serial, 0, request.method, null);
}

function TwitchBlocks_Result(result, serial) {
    var session = TwitchBlocks_Current(), request = session && session.pending;
    if (!request || request.serial !== serial) return;
    session.pending = null;
    var reading = request.method === 'GET', page, cursor, i, item;
    if (reading && result && result.status === 200) {
        try {
            page = JSON.parse(result.responseText);
        } catch (e) {
            page = null;
        }
        if (page && Array.isArray(page.data) && page.pagination) {
            for (i = 0; i < page.data.length; i++) {
                item = page.data[i];
                if (!item || !/^\d+$/.test(item.user_id) || !item.user_login) break;
                request.channels[item.user_id] = TwitchBlocks_Entry(item.user_id, item.user_login, item.display_name, -request.count);
                request.count++;
            }
            cursor = page.pagination.cursor;
            if (i === page.data.length && !cursor) {
                // Merge at completion so a concurrent picture lookup is preserved.
                Object.keys(request.channels).forEach(function (id) {
                    var previous = session.channels[id];
                    if (previous && previous.pictureTime) {
                        request.channels[id].data[2] = previous.data[2];
                        request.channels[id].pictureTime = previous.pictureTime;
                    }
                });
                session.channels = request.channels;
                session.ready = true;
                TwitchBlocks_Save(session);
                return;
            }
            if (i === page.data.length && typeof cursor === 'string' && cursor && !request.cursors[cursor]) {
                request.cursors[cursor] = true;
                TwitchBlocks_Request(session, request, cursor);
                return;
            }
        }
    } else if (!reading && result && result.status === 204) {
        if (request.method === 'PUT') {
            session.channels[request.target] = TwitchBlocks_Entry(request.target, request.name, request.name, Date.now());
        } else {
            delete session.channels[request.target];
            Screens_RemoveLocalBlock(request.target);
        }
        TwitchBlocks_Save(session);
        // Never remove a different card if the viewer moved before Twitch replied.
        var screen = ScreenObj[request.key];
        if (Main_values.Main_Go === request.key && screen && screen.DataObj &&
            screen.DataObj[screen.posY + '_' + screen.posX] === request.card && request.card) {
            if (request.method === 'PUT') Screens_BlockCheckDeleteChannel(request.key);
            else if (request.key === Main_Blocked) Screens_deleteUpdateRows(request.key);
        }
        Main_showWarningDialog(request.method === 'PUT' ? STR_TWITCH_BLOCKED : STR_TWITCH_UNBLOCKED, 2500);
        return;
    }
    if (result && (result.status === 401 || result.status === 403)) {
        session.ready = false;
        session.denied = true;
    } else TwitchBlocks_Schedule(300000);
    if (!reading || (session.denied && Main_values.Main_Go === Main_Blocked)) {
        Main_showWarningDialog(session.denied ? STR_TWITCH_BLOCK_AUTH : STR_TWITCH_BLOCK_ERROR, 5000);
    }
}

function TwitchBlocks_Entry(id, login, display, date) {
    return {date: date, data: [login, id, IMG_404_LOGO, display || login, false]};
}

// Fetch pictures only when the channel list is viewed, never during startup.
function TwitchBlocks_LoadPictures(session) {
    if (!session || session.pictures) return;
    var cutoff = Date.now() - 86400000;
    var ids = Object.keys(session.channels).filter(function (id) {
        return /^\d+$/.test(id) && (session.channels[id].pictureTime || 0) <= cutoff;
    });
    if (ids.length) TwitchBlocks_PictureBatch(session, ids);
}

function TwitchBlocks_PictureBatch(session, ids) {
    var batch = ids.splice(0, 100);
    session.pictures = {serial: ++TwitchBlocks_serial, remaining: ids};
    FullxmlHttpGet(Main_helix_api + 'users?id=' + batch.join('&id='),
        [[clientIdHeader, AddCode_backup_client_id], [Bearer_Header, Bearer + session.token]],
        TwitchBlocks_PictureResult, noop_fun, session.pictures.serial, 0, 'GET', null);
}

function TwitchBlocks_PictureResult(result, serial) {
    var session = TwitchBlocks_Current(), request = session && session.pictures, users;
    if (!request || request.serial !== serial) return;
    session.pictures = null;
    if (!result || result.status !== 200) return;
    try {
        users = JSON.parse(result.responseText).data;
    } catch (e) {
        return;
    }
    if (!Array.isArray(users)) return;

    var pictures = {}, now = Date.now(), screen = ScreenObj[Main_Blocked];
    users.forEach(function (user) {
        var entry = user && session.channels[user.id];
        if (!entry || !/^https:\/\/[^"'<>\s]+$/.test(user.profile_image_url)) return;
        entry.data[2] = pictures[user.id] = user.profile_image_url;
        entry.pictureTime = now;
    });
    Main_setItem(session.cache, JSON.stringify(session.channels));

    // Update mounted and detached rows without rebuilding the grid or losing focus.
    if (screen && !screen.isGame && screen.DataObj) {
        Object.keys(screen.DataObj).forEach(function (pos) {
            var data = screen.DataObj[pos], url = data && pictures[data[1]];
            if (!url) return;
            data[2] = url;
            var row = screen.Cells[pos.split('_')[0]],
                image = row && row.querySelector('img[id="' + screen.ids[1] + pos + '"]');
            if (image && image.src !== url) image.src = url;
        });
    }
    if (request.remaining.length && Main_values.Main_Go === Main_Blocked && screen && !screen.isGame) {
        TwitchBlocks_PictureBatch(session, request.remaining);
    }
}

function TwitchBlocks_Save(session) {
    TwitchBlocks_Schedule(300000);
    var value = JSON.stringify(session.channels);
    if (localStorage.getItem(session.cache) !== value) {
        Main_setItem(session.cache, value);
        OSInterface_UpdateBlockedChannels();
    }
}

function TwitchBlocks_Has(id) {
    var session = TwitchBlocks_Current();
    return Boolean(id && session && session.channels[id]);
}

function TwitchBlocks_Combined(local) {
    var session = TwitchBlocks_Current();
    return session ? Screens_assign({}, session.channels, local || {}) : local || {};
}

function TwitchBlocks_Label(id, local) {
    var session = TwitchBlocks_Current(), remote = TwitchBlocks_Has(id);
    // Freeze the action shown in the menu. A background sync must never turn
    // a local action into an account-wide write or reverse an unblock.
    TwitchBlocks_action = {session: session, target: id, remote: remote, local: local,
        online: remote || (!local && session && session.ready)};
    if (TwitchBlocks_action.online) return remote ? STR_TWITCH_UNBLOCK : STR_TWITCH_BLOCK;
    return local ? STR_UNBLOCK_CHANNEL : STR_BLOCK_CHANNEL;
}

function TwitchBlocks_Apply(key, target, name, local) {
    var session = TwitchBlocks_Current(), action = TwitchBlocks_action, screen = ScreenObj[key];
    TwitchBlocks_action = null;
    if (!action || action.session !== session || action.target !== target ||
        action.remote !== TwitchBlocks_Has(target) || action.local !== local) {
        Main_showWarningDialog(STR_TWITCH_BLOCK_RETRY, 3000);
        return true;
    }
    if (!action.online) {
        if (!local && session) Main_showWarningDialog(session.denied ? STR_TWITCH_BLOCK_AUTH : STR_TWITCH_LOCAL, 5000);
        return false;
    }
    if (!session.ready || !/^\d+$/.test(target) || (session.pending && session.pending.method !== 'GET')) {
        Main_showWarningDialog(session.denied ? STR_TWITCH_BLOCK_AUTH : STR_TWITCH_BLOCK_RETRY, 4000);
        return true;
    }
    // Supersede an in-flight read. Its serial can no longer match the write.
    TwitchBlocks_Request(session, {method: action.remote ? 'DELETE' : 'PUT', target: target,
        name: name || String(target), key: key, card: screen.DataObj[screen.posY + '_' + screen.posX]});
    return true;
}
