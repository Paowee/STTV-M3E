/* Added for STTV Expressive by Paowee on 2026-12-20. */
// Run with node --test tests/expressive.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Load just the functions under test. The full runtime expects Android and Twitch.
function load(file, name, context = {}) {
    const source = fs.readFileSync(path.join(__dirname, '../app/specific', file), 'utf8');
    const start = source.indexOf('function ' + name + '(');
    assert.notEqual(start, -1);
    return vm.runInNewContext('(' + source.slice(start, source.indexOf('\n}', start) + 2) + ')', context);
}

test('live chat ignores malformed emote tags and preserves adjacent ranges', () => {
    const parse = load('ChatLive.js', 'ChatLive_checkEmotes');
    assert.equal(parse({}), null);
    for (const value of ['', '/', '25', '25:', '25:4-', '25:bad', '__proto__:0-1']) {
        assert.equal(JSON.stringify(parse({emotes: value})), '{}');
    }
    const mixed = parse({emotes: '25:0-4,8-12//invalid/emotesv2_test:14-16/'});
    assert.deepEqual(JSON.parse(JSON.stringify(mixed)), {25: [[0, 4], [8, 12]], emotesv2_test: [[14, 16]]});
});

test('settings keep variable-height rows visible on repeated up and down moves', () => {
    const list = {scrollTop: 0, getBoundingClientRect: () => ({top: 30, bottom: 530, height: 500})};
    const reveal = load('Settings.js', 'Settings_RevealRow', {Main_getElementById: () => list});
    for (const [offset, height] of [[100, 50], [450, 140], [1300, 90], [300, 200], [70, 75]]) {
        const row = {getBoundingClientRect() {
            const top = 30 + offset - list.scrollTop;
            return {top, bottom: top + height, height};
        }};
        reveal(row);
        assert.ok(row.getBoundingClientRect().top >= 30);
        assert.ok(row.getBoundingClientRect().bottom <= 530);
        const position = list.scrollTop;
        reveal(row);
        assert.equal(list.scrollTop, position);
    }
});

test('drawer focus follows the D-pad independently of the current screen', () => {
    const classes = new Map();
    const context = {
        Sidepannel_Sidepannel_Pos: 0,
        Sidepannel_Pos_Screens: [1, 3],
        Main_AddClass: (id, name) => classes.set(id, name),
        Main_RemoveClass: (id, name) => {
            if (classes.get(id) === name) classes.delete(id);
        }
    };
    for (const name of ['UnSetTopOpacity', 'SetTopOpacity', 'AddFocusMain', 'RemoveFocusMain']) {
        context['Sidepannel_' + name] = load('Sidepannel.js', 'Sidepannel_' + name, context);
    }
    context.Sidepannel_SetTopOpacity(1);
    context.Sidepannel_Sidepannel_Pos = 4;
    context.Sidepannel_AddFocusMain();
    assert.equal(classes.get('side_panel_new_3'), 'side_panel_new_icons_start');
    assert.equal(classes.get('side_panel_movel_new_3'), 'side_panel_new_icons_start');
    assert.equal(classes.get('side_panel_new_4'), 'drawer_icon_focus');
    assert.equal(classes.get('side_panel_movel_new_4'), 'side_panel_new_icons_text');
    context.Sidepannel_RemoveFocusMain();
    assert.equal(classes.size, 2);
    context.Sidepannel_Sidepannel_Pos = 10;
    context.Sidepannel_AddFocusMain();
    assert.equal(classes.has('side_panel_new_10'), false);
    assert.equal(classes.get('side_panel_movel_new_10'), 'side_panel_new_icons_text_botton');
    context.Sidepannel_RemoveFocusMain();
    context.Sidepannel_UnSetTopOpacity();
    assert.equal(classes.size, 0);
});

test('rounding follows the existing image preference', () => {
    let enabled = 1;
    const seen = [];
    const update = load('Settings.js', 'Settings_UpdateRoundImages', {
        Settings_Obj_default: key => key === 'round_images' && enabled,
        document: {documentElement: {classList: {toggle: (name, on) => seen.push([name, on])}}}
    });
    update();
    enabled = 0;
    update();
    assert.deepEqual(seen, [['rounded-avatars', true], ['rounded-avatars', false]]);
});

test('a reused status overlay resets its tone on each message', () => {
    const element = {setAttribute(name, value) { this[name] = value; }};
    const show = load('Main.js', 'Main_SetNotice', {Main_innerHTMLWithEle: (el, text) => { el.text = text; }});
    for (const tone of ['error', 'success', 'warning', undefined]) {
        show(element, 'status', tone);
        assert.equal(element['data-tone'], tone || 'info');
        assert.equal(element.text, 'status');
    }
});

test('custom color preview uses the actual focus outline and watched color', () => {
    let css;
    const preview = load('SettingsColor.js', 'SettingsColor_SetAnimationStyleTest', {
        Main_innerHTML: (id, style) => { css = style; }
    });
    preview(['#222', '#fff', '#cba', '#fea']);
    assert.match(css, /--card-ring:#cba;/);
    assert.match(css, /vod_watched_test\{background:#fea/);
});

test('About keeps license and dependency links in every shipped language', () => {
    const dir = path.join(__dirname, '../app/languages');
    const read = name => fs.readFileSync(path.join(dir, name + '.js'), 'utf8');
    for (const file of fs.readdirSync(dir).filter(name => /^[a-z]{2}_[A-Z]{2}\.js$/.test(name))) {
        const language = file.slice(0, -3);
        const context = vm.createContext({Main_IsOn_OSInterface: true, Main_GetAppImageUrl: name => name});
        for (const name of new Set(['0_Strings', 'default', 'en_US', language])) {
            vm.runInContext(read(name), context, {filename: name});
        }
        context.en_USLang();
        if (language !== 'en_US') context[language + 'Lang']();
        context.DefaultLang();
        assert.equal(context.STR_ABOUT_REPO, 'https://github.com/Paowee/STTV-M3E');
        assert.match(context.STR_ABOUT_INFO_0, /SmartTwitchTV · fgl27/);
        assert.match(context.STR_ABOUT_INFO_0, /github.com\/fgl27\/SmartTwitchTV/);
        assert.match(context.STR_ABOUT_INFO_0, /sttvdependency/);
        assert.doesNotMatch(context.STR_ABOUT_INFO_0, /about_support|about_qr|paypal|bitcoin|donatetofgl27|<img|mailto:|\/issues|\/releases|undefined/);
    }
});

test('Controls help scrolls in both directions with short and page steps', () => {
    const list = {clientHeight: 400, scrollTop: 0};
    const move = load('Main.js', 'Main_ScrollControls', {
        KEY_UP: 38, KEY_DOWN: 40, KEY_PG_UP: 33, KEY_PG_DOWN: 34,
        Main_getElementById: () => ({querySelector: () => list})
    });
    move('dialog_controls', 40);
    const shortStep = list.scrollTop;
    assert.ok(shortStep > 0);
    move('dialog_controls', 38);
    assert.equal(list.scrollTop, 0);
    move('dialog_controls_player', 34);
    assert.ok(list.scrollTop > shortStep && list.scrollTop < list.clientHeight);
    move('dialog_controls_player', 33);
    assert.equal(list.scrollTop, 0);
});

test('empty player responses complete the matching request once without a retry', () => {
    const calls = [];
    const context = {
        PlayHLS_ParseResponse: load('PlayHLS.js', 'PlayHLS_ParseResponse'),
        PlayHLS_RequestFailed: load('PlayHLS.js', 'PlayHLS_RequestFailed'),
        done: (result, x, y) => calls.push([JSON.parse(result).status, JSON.parse(result).checkResult, x, y])
    };
    for (const name of ['PlayHLS_GetTokenResult', 'PlayHLS_PlayListUrlResult']) {
        const receive = load('PlayHLS.js', name, context);
        for (const data of [null, 'null', '', 'bad json']) {
            calls.length = 0;
            receive(data, 17, '1', '0', 'sample', '0', '2', 'done');
            assert.deepEqual(calls, [[0, 17, 2, 17]]);
        }
    }
});

test('ping monitoring defaults to on and respects the loaded Yes and No settings', () => {
    const source = fs.readFileSync(path.join(__dirname, '../app/specific/Settings.js'), 'utf8');
    const setting = source.match(/ping_monitoring: (\{[^}]+\})/)[1];
    const start = source.indexOf('function Settings_SetDefaults()');
    const initialize = source.slice(start, source.indexOf('    Settings_ExtraCodecs(false);', start));
    for (const [saved, expected] of [[undefined, true], [2, true], [1, false]]) {
        const calls = [];
        const context = {
            Settings_value: {ping_monitoring: vm.runInNewContext('(' + setting + ')')},
            Play_BottomIconsSet() {},
            Main_getItemInt: (key, fallback) => saved === undefined ? fallback : saved,
            OSInterface_SetPingMonitoring: enabled => calls.push(enabled)
        };
        for (const name of ['Settings_Obj_length', 'Settings_Obj_default', 'Settings_SetPingMonitoring']) {
            context[name] = load('Settings.js', name, context);
        }
        vm.runInNewContext(initialize + 'Settings_SetPingMonitoring(); } Settings_SetDefaults();', context);
        assert.deepEqual(calls, [expected]);
    }
});

test('player overlays track per-stream volume and mute in split and multistream layouts', () => {
    const output = {};
    const ctx = {
        Play_volumes: [100, 30, 60, 0], Play_audio_enable: [false, true, true, true],
        Play_MultiEnable: false, PlayExtra_PicturePicture: true, STR_SPACE_HTML: ' ',
        Play_MultiArray: [{data: [1]}, {data: [2]}, {data: [3]}, {data: []}],
        Main_innerHTML: (id, html) => { output[id] = html.trim(); }
    };
    for (const name of ['Play_VolumeIcon', 'Play_GetVolLevel', 'Play_GetAudioIcon', 'Play_SetAudioIcon']) {
        ctx[name] = load('PlayEtc.js', name, ctx);
    }
    ctx.Play_SetAudioIcon();
    assert.match(output.chat_container_sound_icon0, /^<svg /);
    assert.equal(output.chat_container_sound_icon0, ctx.Play_VolumeIcon(0));
    assert.equal(output.chat_container_sound_icon1, ctx.Play_VolumeIcon(2));
    assert.equal(output.stream_info_pp_audio_1, output.chat_container_sound_icon1);
    ctx.Play_audio_enable[0] = true;
    ctx.PlayExtra_PicturePicture = false;
    ctx.Play_SetAudioIcon();
    assert.equal(output.stream_info_audio, ctx.Play_VolumeIcon(4));
    ctx.Play_MultiEnable = true;
    for (const suffix of ['', '_big']) {
        ctx.Play_Multi_MainBig = !!suffix;
        ctx.Play_SetAudioIcon();
        assert.equal(output['stream_info_multi_audio' + suffix + 2], ctx.Play_VolumeIcon(3));
        assert.equal(output['stream_info_multi_audio' + suffix + 3], '');
    }
});

test('chat timeout notices use the localized duration and keep bans separate', () => {
    const read = name => fs.readFileSync(path.join(__dirname, '../app/languages', name + '.js'), 'utf8');
    const row = {};
    const ctx = {
        Chat_div: [{getElementsByClassName: () => [row]}], ChatLive_ClearChat: true,
        Main_AddClassWithEle() {}, Main_RemoveClassWithEle() {}
    };
    for (const source of [read('en_US'), read('default')]) {
        for (const line of source.split('\n')) {
            if (/^\s*(?:var )?STR_(SPACE|SECONDS?|CHAT_MESSAGE_DELETED_(ALL|TIMEOUT)) [+:]?=/.test(line)) vm.runInNewContext(line, ctx);
        }
    }
    const clean = load('ChatLive.js', 'ChatLive_CleanUser', ctx);
    for (const duration of ['1', '30', '95', undefined]) {
        clean(0, {tags: {'target-user-id': '42', 'ban-duration': duration}});
        assert.equal(row.innerHTML, duration
            ? 'This user was timed out for ' + duration + (duration === '1' ? ' second.' : ' seconds.') + ' Their messages were removed.'
            : 'All messages from this user were deleted');
    }
});

test('system clock follows Android on refresh and preserves manual formats', () => {
    const source = fs.readFileSync(path.join(__dirname, '../app/specific/Settings.js'), 'utf8');
    const style = vm.runInNewContext('(' + source.match(/clock_style: (\{[^}]+\})/)[1] + ')');
    assert.equal(style.defaultValue, 4);
    style.defaultValue--;
    const output = {};
    let use24 = true, reads = 0;
    const ctx = vm.createContext({
        Settings_value: {clock_style: style}, Main_IsOn_OSInterface: true,
        Android: {Is24HourFormat() { reads++; return use24; }},
        Main_textContent(id, text) { output[id] = text; },
        Main_values: {}, UserLiveFeed_FeedPosX: 0, Main_clock_date: '',
        Screens_SetLastRefresh() {}, UserLiveFeedobj_SetLastRefresh() {}, Sidepannel_SetLastRefresh() {},
        Main_getclock() { return ctx.Main_clock_H_M = ctx.Main_getHours(new Date(2026, 0, 1, 20, 5)); }
    });
    ctx.Play_lessthanten = load('Play.js', 'Play_lessthanten', ctx);
    ctx.OSInterface_Is24HourFormat = load('OSInterface.js', 'OSInterface_Is24HourFormat', ctx);
    ctx.Main_getHours = load('Main.js', 'Main_getHours', ctx);
    const refresh = load('Main.js', 'Main_updateClock', ctx);
    for (const [index, format, expected] of [[3, true, '20:05'], [3, false, '08:05 PM'],
        [0, false, '20:05'], [1, true, '08:05 PM'], [2, true, '08:05']]) {
        style.defaultValue = index;
        use24 = format;
        refresh();
        assert.equal(output.label_clock, expected);
        assert.equal(output.stream_clock_time, expected);
        if (index === 3 && !format) {
            assert.equal(ctx.Main_getHours(new Date(2026, 0, 1, 0)), '12:00 AM');
            assert.equal(ctx.Main_getHours(new Date(2026, 0, 1, 12)), '12:00 PM');
        }
    }
    assert.equal(reads, 2);
});

test('Back from Live Feed restores the previous sidebar focus before returning to the screen', () => {
    const calls = [];
    const ctx = vm.createContext({
        Sidepannel_Sidepannel_Pos: 10, Sidepannel_ThumbDoc: {}, Main_body: {},
        Sidepannel_MovelDiv: {style: {}}, Sidepannel_FixDiv: {style: {}}, Sidepannel_FixdefaultMargin: 0,
        Sidepannel_HideEle: (keep, full) => calls.push(['feed', keep, full]),
        Sidepannel_Hidecenefeed() {}, Main_AddClassWithEle() {}, Main_EventScreen() {},
        Main_removeEventListener: (type, fn) => calls.push(['remove', fn]),
        Main_addEventListener: (type, fn) => calls.push(['add', fn]),
        Sidepannel_AddFocusMain: () => calls.push(['focus', ctx.Sidepannel_Sidepannel_Pos]),
        Sidepannel_Hide: () => calls.push('hide'), Main_SwitchScreen: () => calls.push('screen')
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../app/general/TVKeyValue.js'), 'utf8'), ctx);
    assert.equal(ctx.KEY_RETURN, 113); // Android forwards Back to the WebView as F2.
    for (const name of ['Sidepannel_handleKeyDown', 'Sidepannel_handleKeyDownMain', 'Sidepannel_userLiveKeyRight', 'Sidepannel_StartMain']) {
        ctx[name] = load('Sidepannel.js', name, ctx);
    }
    for (const keyCode of [ctx.KEY_RETURN, ctx.KEY_KEYBOARD_BACKSPACE, ctx.KEY_RIGHT]) {
        calls.length = 0;
        ctx.Sidepannel_IsMain = false;
        ctx.Sidepannel_handleKeyDown({keyCode});
        assert.equal(ctx.Sidepannel_IsMain, true);
        assert.deepEqual(calls, [['feed', false, true], ['remove', ctx.Sidepannel_handleKeyDown],
            ['add', ctx.Sidepannel_handleKeyDownMain], ['focus', 10]]);
        ctx.Sidepannel_handleKeyDownMain({keyCode: ctx.KEY_RETURN});
        assert.deepEqual(calls.slice(4), ['hide', 'screen']);
    }
});

test('the Android player and both WebView entry points expose the same native callbacks', () => {
    const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    const player = read('apk/app/src/main/java/bms/rifuni/twitch/expressive/PlayerActivity.java');
    const api = read('release/api.js');
    const main = read('app/specific/Main.js');
    assert.match(api, /root\.sttvExpressive = sttvExpressive/);
    const callbacks = new Set(Array.from(player.matchAll(/sttvExpressive\.(\w+)\(/g), match => match[1]));
    assert.ok(callbacks.has('Main_CheckResume'));
    for (const source of [api, main]) {
        const bridge = source.split('sttvExpressive = {')[1].split('};')[0];
        for (const name of callbacks) assert.ok(bridge.includes(name + ':'), name);
    }
});

test('live notification duration defaults to seven seconds and passes every choice to Android', () => {
    const source = fs.readFileSync(path.join(__dirname, '../app/specific/Settings.js'), 'utf8');
    const setting = vm.runInNewContext('(' + source.match(/live_notification_duration: (\{[^}]+\})/)[1] + ')');
    const sent = [];
    const ctx = vm.createContext({
        Settings_value: {live_notification_duration: setting},
        Main_IsOn_OSInterface: true,
        Android: {SetNotificationLiveDuration: seconds => sent.push(seconds)}
    });
    for (const name of ['Settings_Obj_default', 'Settings_Obj_values', 'Settings_notification_live_duration']) {
        ctx[name] = load('Settings.js', name, ctx);
    }
    ctx.OSInterface_SetNotificationLiveDuration = load('OSInterface.js', 'OSInterface_SetNotificationLiveDuration', ctx);
    setting.defaultValue--; // Settings_SetDefaults converts stored choices to zero-based indices.
    ctx.Settings_notification_live_duration();
    assert.equal(sent.pop(), 7);
    setting.values.forEach((_, index) => {
        setting.defaultValue = index;
        ctx.Settings_notification_live_duration();
    });
    assert.deepEqual(sent, [5, 7, 10, 15, 20, 25, 30]);
});

test('player feed keeps focus and DOM order during rapid scrolling and instant jumps', () => {
    for (const visible of [5, 8]) {
        const mounted = [];
        const div = {style: {}, insertBefore(cell, next) {
            mounted.splice(next ? mounted.indexOf(next) : mounted.length, 0, cell);
            cell.parentNode = this;
        }};
        const cells = Array.from({length: 40}, (_, index) => ({index, style: {}}));
        const context = {
            UserLiveFeed_obj: [{div, IsGame: visible === 8, windowStart: 0, windowEnd: 0}],
            UserLiveFeed_cell: [cells], UserLiveFeed_FeedPosY: [0], Screens_SettingDoAnimations: true,
            Main_RemoveElement(cell) {
                mounted.splice(mounted.indexOf(cell), 1);
                cell.parentNode = null;
            }
        };
        const position = load('UserLiveFeed.js', 'UserLiveFeed_PositionRow', context);
        const indices = cells.map(cell => cell.index);
        for (const index of [...indices, ...indices.reverse(), 39, 9, 6, 0]) {
            context.UserLiveFeed_FeedPosY[0] = index;
            position(0, cells.length, false);
            assert.ok(mounted.includes(cells[index]));
            assert.ok(mounted.length <= visible + 2);
            assert.ok(mounted.every((cell, i) => cell.index === mounted[0].index + i));
            assert.equal(div.style.transition, '');
            const first = Math.max(0, Math.min(index - Math.floor(visible / 2), cells.length - visible));
            assert.equal(div.style.transform, 'translateX(calc(var(--feed-step) * ' + -first + '))');
        }
        position(0, cells.length, true);
        assert.equal(div.style.transition, 'none');
        context.Screens_SettingDoAnimations = false;
        position(0, cells.length, false);
        assert.equal(div.style.transition, 'none');
    }
});

test('large prompt text starts off and follows the saved or newly selected value', () => {
    const source = fs.readFileSync(path.join(__dirname, '../app/specific/Settings.js'), 'utf8');
    const initial = Number(source.match(/large_prompt_text: \{[^}]*defaultValue: (\d+)/)[1]);
    let saved = initial;
    const classes = new Set();
    const apply = load('Settings.js', 'Settings_SetLargePromptText', {
        Settings_Obj_default: key => {
            assert.equal(key, 'large_prompt_text');
            return saved - 1;
        },
        document: {documentElement: {classList: {toggle(name, on) {
            if (on) classes.add(name);
            else classes.delete(name);
        }}}}
    });
    apply();
    assert.equal(classes.size, 0);
    saved = 2;
    apply();
    assert.ok(classes.has('large-prompt-text'));
    saved = 1;
    apply();
    assert.equal(classes.size, 0);
});

test('VOD feed distinguishes empty, disabled and recorded history independently of live history', () => {
    const vod = {Type: 'vod', histPosX: [0, 0]}, live = {Type: 'live', histPosX: [0, 1]};
    const history = {vod: []};
    const messages = [], cards = [];
    const context = {
        ScreenObj: [vod, live], Main_HistoryVod: 0, Main_HistoryLive: 1,
        STR_HISTORY_DISABLED: 'off', STR_HISTORY_VOD_EMPTY: 'no VODs', STR_HISTORY_EMPTY_CONTENT: 'empty',
        STR_REFRESH_PROBLEM: 'error', UserLiveFeedobj_UserVodHistoryPos: 10, UserLiveFeedobj_UserHistoryPos: 7,
        UserLiveFeedobj_HolderDiv: (pos, text) => messages.push(text),
        AddUser_IsUserSet: () => true, AddUser_UsernameArray: [{id: 'test'}], Main_values_History_data: {test: history},
        Main_history_GetById: () => null, Main_history_Clean_deleted() {}, Main_Slice: data => data.slice(),
        Main_setHistoryItem() {}, UserLiveFeedobj_StartDefault() {}, UserLiveFeed_itemsCount: {10: 0},
        UserLiveFeed_idObject: {10: {}}, UserLiveFeed_cell: {10: cards}, UserLiveFeedobj_SetLastPosition() {},
        UserLiveFeed_loadDataSuccessFinish() {}, UserLiveFeedobj_CreateVodFeed: (pos, index, id, data) => data[7]
    };
    context.Main_history_EmptyText = load('Main.js', 'Main_history_EmptyText', context);
    context.UserLiveFeedobj_Empty = load('UserLiveFeedobj.js', 'UserLiveFeedobj_Empty', context);
    const save = load('Main.js', 'Main_Set_history', context);
    const show = load('UserLiveFeedobj.js', 'UserLiveFeedobj_UserVodHistory', context);
    const data = ['thumbnail', '', '', '', '', '', 'channel', '123'];
    show();
    context.UserLiveFeedobj_Empty(7);
    vod.histPosX[1] = 1;
    save('vod', data);
    assert.equal(history.vod.length, 0);
    show();
    vod.histPosX[1] = 0;
    save('vod', data);
    show();
    assert.deepEqual(messages, ['no VODs', 'off', 'off']);
    assert.deepEqual(cards, ['123']);
});

test('full transparency overrides the chat opacity floor without losing the saved level', () => {
    const settings = {ChatBackground: 15, ChatTransparent: false};
    const style = new Map();
    const apply = load('Play.js', 'Play_ChatBackgroundChange', {
        Main_values: settings,
        Play_chat_container: {style: {setProperty: (key, value) => style.set(key, value)}},
        Chat_SetHighlights() {}
    });
    function opacity() {
        apply(false);
        return Number(style.get('--chat-opacity'));
    }
    assert.equal(opacity(), 0.75);
    settings.ChatTransparent = true;
    assert.equal(opacity(), 0);
    settings.ChatTransparent = false;
    assert.equal(opacity(), 0.75);
    settings.ChatBackground = 4; // Older versions allowed 20%.
    assert.equal(opacity(), 0.5);
});
