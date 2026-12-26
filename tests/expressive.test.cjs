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
        Main_HasNativeDialogs: () => false, Sidepannel_Pos_Screens: [1, 3],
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
        const about = load('Main.js', 'Main_NativeText')(context.STR_ABOUT_INFO_0);
        assert.ok(about.endsWith('This app has been vibecoded by a Pigeon playing Phigros. Coo coo~'));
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

test('Left or Back opens the drawer over Following and closing it returns to the feed', () => {
    const calls = [];
    const ctx = vm.createContext({
        Sidepannel_UpdateFollowingCount() {}, Sidepannel_Sidepannel_Pos: 14, Main_values: {}, Sidepannel_PosFeed: 5,
        Sidepannel_ReleaseRefresh() {}, Sidepannel_CheckIfIsLiveSTop() {}, Sidepannel_ObjNotNull: () => false,
        Sidepannel_RemoveFocusMain() {}, AddUser_UserHasToken: () => true,
        Sidepannel_StartFeed: () => calls.push('resume'),
        Main_body: {classList: {contains: name => name === 'following_open'}, style: {setProperty: (name, value) => assert.equal(value, '288px')}},
        Sidepannel_MovelDiv: {style: {}, offsetWidth: 384}, Sidepannel_FixDiv: {style: {}, offsetWidth: 96}, Sidepannel_FixdefaultMargin: 0,
        Sidepannel_HideEle: (keep, full) => calls.push(['feed', keep, full]),
        Sidepannel_Hidecenefeed: () => calls.push('closed'), Main_AddClassWithEle() {},
        Main_removeEventListener: (type, fn) => calls.push(['remove', fn]),
        Main_addEventListener: (type, fn) => calls.push(['add', fn]),
        Sidepannel_AddFocusMain: () => calls.push(['focus', ctx.Sidepannel_Sidepannel_Pos]),
        Sidepannel_Hide: () => calls.push('hide'), Main_SwitchScreen: () => calls.push('screen')
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../app/general/TVKeyValue.js'), 'utf8'), ctx);
    assert.equal(ctx.KEY_RETURN, 113); // Android forwards Back to the WebView as F2.
    for (const name of ['Sidepannel_handleKeyDown', 'Sidepannel_handleKeyDownMain', 'Sidepannel_userLiveKeyRight', 'Sidepannel_StartMain', 'Sidepannel_OpenFollowing', 'Sidepannel_SelectFollowing']) {
        ctx[name] = load('Sidepannel.js', name, ctx);
    }
    for (const keyCode of [ctx.KEY_RETURN, ctx.KEY_KEYBOARD_BACKSPACE, ctx.KEY_LEFT]) {
        calls.length = 0;
        ctx.Sidepannel_IsMain = false;
        ctx.Sidepannel_handleKeyDown({keyCode});
        assert.equal(ctx.Sidepannel_IsMain, true);
        assert.deepEqual(calls, [['remove', ctx.Sidepannel_handleKeyDown],
            ['add', ctx.Sidepannel_handleKeyDownMain], ['focus', 14]]);
        ctx.Sidepannel_Sidepannel_Pos = 4;
        ctx.Sidepannel_handleKeyDownMain({keyCode: keyCode === ctx.KEY_LEFT ? ctx.KEY_RIGHT : ctx.KEY_RETURN});
        assert.deepEqual(calls.slice(3), [['remove', ctx.Sidepannel_handleKeyDownMain], 'resume']);
        assert.equal(ctx.Sidepannel_PosFeed, 5);
        assert.equal(ctx.Sidepannel_Sidepannel_Pos, 14);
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

test('language badges preserve codes and use only local mapped assets', () => {
    const source = fs.readFileSync(path.join(__dirname, '../app/specific/Main.js'), 'utf8');
    const context = {window: {location: {hostname: 'appassets.androidplatform.net'}}};
    vm.runInNewContext(source.slice(source.indexOf('var Main_LanguageFlags'), source.indexOf('function Main_GetAppImageUrl')), context);
    const badge = context.Main_LanguageBadge;
    const flags = {EN: 'en', JA: 'jp', JP: 'jp', ES: 'es', PT: 'br', 'PT-BR': 'br', 'PT-PT': 'pt', FR: 'fr', DE: 'de', RU: 'ru', ZH: 'zh', 'ZH-CN': 'cn', 'ZH-TW': 'tw',
        ID: 'id', BG: 'bg', CS: 'cz', DA: 'dk', EL: 'gr',
        FI: 'fi', IT: 'it', HI: 'in', HU: 'hu', KO: 'kr',
        MS: 'my', NL: 'nl', NO: 'no', PL: 'pl', RO: 'ro',
        SK: 'sk', SV: 'se', TH: 'th', TR: 'tr', VI: 'vn',
        TL: 'ph', UK: 'ua', CA: 'senyera', ASL: 'asl'
    };
    for (const [code, flag] of Object.entries(flags)) {
        const label = '[' + code + ']';
        const html = badge(label);
        assert.ok(html.includes('src="flags/' + flag + '.svg" alt="' + label + '"'));
        assert.ok(html.includes('>' + label + '</span>'));
        assert.ok(fs.existsSync(path.join(__dirname, '../app/flags', flag + '.svg')));
    }
    for (const code of ['[AR]', '[XYZ]']) {
        assert.ok(!badge(code).includes('<img'));
        assert.ok(badge(code).includes('>' + code + '</span>'));
    }
    assert.equal(badge(''), '');
    assert.ok(!badge('[<img>]').includes('<img'));
});

test('Live Feed preview refreshes the badge when the selected stream changes', () => {
    const info = ['thumbnail'];
    const target = {};
    const noop = () => {};
    const update = load('Sidepannel.js', 'Sidepannel_UpdateThumbDiv', {
        Sidepannel_ObjNotNull: () => true, Sidepannel_GetObj: () => info,
        Sidepannel_UpdateThumbDoc: {}, Main_SidePannelSize: '', Main_randomImg: '',
        Sidepannel_UpdateThumbDivQuality: target, Sidepannel_UpdateThumbDivName: {},
        Sidepannel_UpdateThumbDivTitle: {}, Sidepannel_UpdateThumbDivGame: {},
        Sidepannel_UpdateThumbDivViews: {}, Sidepannel_UpdateThumbDivThumb: {},
        Main_innerHTMLWithEle: (el, html) => { el.innerHTML = html; },
        Main_LanguageBadge: code => code ? 'badge ' + code : '',
        Sidepannel_partnerIcon: noop, Main_ReplaceLargeFont: noop, twemoji: {parse: noop},
        STR_PLAYING: '', STR_FOR: '', STR_SPACE_HTML: '', Main_GetViewerStrings: noop,
        Play_LoadLogo: noop, Sidepannel_updateThumbInfo: noop
    });
    for (const code of ['[EN]', '[AR]', '']) {
        info[5] = code;
        update();
        assert.equal(target.innerHTML, code ? 'badge ' + code : '');
    }
});

test('Live Feed fills missing profile language from the matching live stream only', () => {
    const row = {5: '', 7: 'live', 14: 'channel'};
    const badge = {};
    const update = load('Sidepannel.js', 'Sidepannel_ThumbInfoUpdate', {
        ScreensObj_LiveCellArray: item => item,
        Sidepannel_ObjNotNullPos: () => true,
        Sidepannel_GetObjPos: () => ({...row}),
        UserLiveFeed_DataObj: [[row, row]], UserLiveFeedobj_UserLivePos: 0,
        Sidepannel_PosFeed: 0, Sidepannel_UpdateThumbDivQuality: badge,
        Main_innerHTMLWithEle: (el, html) => { el.html = html; },
        Main_LanguageBadge: code => 'badge ' + code
    });
    const live = {...row, 5: '[EN]', 15: 'en'};
    update({data: [{...live, 7: 'stale'}]}, '0');
    assert.equal(row[5], '');
    update({data: [live]}, '0');
    assert.equal(badge.html, 'badge [EN]');
    assert.equal(row[15], 'en');
    update({data: [{...live, 5: ''}]}, '0');
    assert.equal(row[5], '[EN]');
    update({data: [{...live, 5: '[JA]', 15: 'ja'}]}, '0');
    assert.equal(row[5], '[EN]');
    assert.equal(row[15], 'en');
    assert.equal(badge.html, 'badge [EN]');
});

test('Live is home with or without authorization', () => {
    for (const signedIn of [true, false]) {
        const home = load('Screens.js', 'Screens_DefaultHome', {AddUser_UserHasToken: () => signedIn, Main_ForYou: 27, Main_Live: 1});
        assert.equal(home(), 1);
    }
});

test('For You blends follows with discovery, respects blocks, and leaves guest ordering intact', () => {
    const rank = load('ScreensObj.js', 'ScreensObj_RankForYou', {
        AddUser_IsUserSet: () => true, Screens_getChannelIsBlocked: id => id === 'blocked',
        Screens_getGameIsBlocked: id => id === 'hidden', ScreensObj_CheckIsMature: value => !value.isMature
    });
    const stream = (id, game, language = 'en') => ({id, broadcaster: {id, language}, game: {id: game}});
    const discovery = [stream('top', 'art'), stream('new', 'games'), stream('favorite', 'games'), stream('blocked'), stream('skip', 'hidden')].map(node => ({node}));
    const following = [stream('friend'), stream('favorite', 'games'), stream('wrong', 'art', 'ja'), {...stream('adult'), isMature: true}].map(s => ({stream: s}));
    const history = [{date: 12345, data: {14: 'favorite', 18: 'games'}}];
    const ids = rows => Array.from(rows, row => row.stream.id);
    assert.deepEqual(ids(rank(discovery, following, history, 'en', 12345)), ['favorite', 'friend', 'new', 'top']);
    assert.deepEqual(ids(rank(discovery, [], [], '', 12345)), ['top', 'new', 'favorite']);
    assert.deepEqual(ids(rank([], [], [], '', 12345)), []);
});

test('For You never uses another account’s follows or an expired list', () => {
    const cache = {owner: 'a', time: 1000, rows: [{stream: {id: '1'}}]};
    const rows = load('ScreensObj.js', 'ScreensObj_FollowedRows', {
        UserLiveFeed_obj: [{recommendations: cache}], UserLiveFeedobj_UserLivePos: 0,
        Settings_GetAutoRefreshTimeout: () => 500, Date: {now: () => 1100}
    });
    assert.equal(rows('a'), cache.rows);
    assert.equal(rows('b'), null);
    assert.equal(rows(''), null);
    cache.time = 0;
    assert.equal(rows('a'), null);
});

test('ordinary launches choose Live while explicit screen choices still win', () => {
    for (const authorized of [false, true]) {
        let opened;
        const ctx = {
            Main_Live: 1, Main_ForYou: 27, Main_Users: 2, Main_UserLive: 7, Main_usergames: 8,
            Main_UserVod: 9, Main_UserChannels: 10, Main_HistoryLive: 21, Main_HistoryVod: 22,
            Main_HistoryClip: 23, Main_Blocked: 25, Main_GoBefore: 1, Main_values: {},
            Settings_value: {start_user_screen: {defaultValue: 0}, restor_playback: {defaultValue: 0}},
            Play_data: {data: []}, Play_data_base: {data: []}, OSInterface_GetLastIntentObj: () => null,
            Main_ShowElement: () => {}, AddUser_UserIsSet: () => authorized, AddUser_UserHasToken: () => authorized,
            ScreenObj: {}, Users_beforeUser: 0
        };
        for (const key of [1, 2, 27]) ctx.ScreenObj[key] = {init_fun: () => { opened = key; }};
        ctx.Screens_DefaultHome = load('Screens.js', 'Screens_DefaultHome', ctx);
        const init = load('Screens.js', 'Screens_first_init', ctx);
        init();
        assert.equal(opened, 1);
        ctx.Settings_value.start_user_screen.defaultValue = 1;
        init();
        assert.equal(opened, 2);
    }
});

test('live queries fall back to broadcastSettings.language when broadcaster.language is missing', () => {
    const noop = () => {};
    const cellArray = load('ScreensObj.js', 'ScreensObj_LiveQueryCellArray', {
        Main_formatNumber: n => String(n),
        Main_is_rerun: () => false,
        Play_streamLiveAt: noop
    });
    const henya = cellArray({stream: {id: '1', viewersCount: 100, broadcaster: {language: 'JA', broadcastSettings: {language: 'EN'}}}});
    assert.equal(henya[5], '[JA]');
    assert.equal(henya[15], 'JA');
    const amalee = cellArray({stream: {id: '2', viewersCount: 100, broadcaster: {language: null, broadcastSettings: {language: 'EN'}}}});
    assert.equal(amalee[5], '[EN]');
    assert.equal(amalee[15], 'EN');
});

test('player stream info refresh preserves an existing language badge', () => {
    const noop = () => {};
    const Play_data = {data: {length: 16, 5: '[JA]', 14: '42', 15: 'JA'}};
    const update = load('Play.js', 'Play_updateStreamInfoEnd', {
        Play_data,
        ScreensObj_LiveCellArray: response => Object.assign([], {length: 16, 5: '[' + response.language.toUpperCase() + ']', 14: response.user_id, 15: response.language}),
        Main_A_equals_B: (a, b) => a === b,
        Play_UpdateMainStreamDiv: noop,
        Main_Set_history: noop,
        Play_isPlaying: () => true
    });
    update({user_id: '42', language: 'en'});
    assert.equal(Play_data.data[5], '[JA]');
    assert.equal(Play_data.data[15], 'JA');
    Play_data.data[5] = '';
    Play_data.data[15] = '';
    update({user_id: '42', language: 'en'});
    assert.equal(Play_data.data[5], '[EN]');
    assert.equal(Play_data.data[15], 'en');
});

test('menu header clears old sections, including on a direct transition to Add User', () => {
    const text = {}, hidden = new Set();
    const ctx = {
        STR_SPACE_HTML: '&nbsp;', STR_USER_ADD: 'Add User', Main_values: {}, Main_addUser: 17,
        AddUser_Attempt: 0, AddUser_Prompt: 0, Main_CloseNotice: () => 0,
        Main_textContent: (id, value) => { text[id] = value; },
        Main_HideElement: id => hidden.add(id), Main_ShowElement: id => hidden.delete(id),
        Main_HideWarningDialog() {}, Main_showLoadDialog() {}, AddUser_inputFocus() {},
        AddUser_UsernameArray: [], Main_Users: 6, Main_Live: 1, AddUser_RemoveinputFocus() {},
        Main_removeEventListener() {}, AddUser_handleKeyDown() {}, Main_HideLoadDialog() {},
        Main_clearTimeout() {}, AddUser_getCodeCheckId: null
    };
    ctx.ScreensObj_SetTopLable = load('ScreensObj.js', 'ScreensObj_SetTopLable', ctx);
    ctx.ScreensObj_SetTopLable('User', ' Following channels');
    assert.deepEqual(text, {menu_title: 'User', menu_section: 'Following channels'});
    ctx.ScreensObj_SetTopLable('Search&nbsp;Videos', '<example>');
    assert.deepEqual(text, {menu_title: 'Search Videos', menu_section: '<example>'});
    load('AddUser.js', 'AddUser_init', ctx)();
    assert.deepEqual(text, {menu_title: 'Add User', menu_section: ''});
    assert.ok(hidden.has('controls_div'));
    load('AddUser.js', 'AddUser_exit', ctx)();
    assert.ok(!hidden.has('controls_div'));
});

test('Settings hides the whole refresh group until exit and keeps Back available', () => {
    const hidden = new Set(), hints = {};
    const ctx = {
        Main_addEventListener() {}, Main_removeEventListener() {}, Settings_handleKeyDown() {},
        Main_HasNativeDialogs: () => false, Settings_NativeActive: false,
        Main_RestoreTopLabel() {hints.label_thumb = 'Options';},
        STR_SETTINGS: 'Settings', STR_GOBACK: 'Back', STR_THUMB_OPTIONS_TOP: 'Options',
        Main_IconLoad: (id, icon, hint) => { hints[id] = hint; }, ScreensObj_SetTopLable() {},
        Main_HideElement: id => hidden.add(id), Main_ShowElement: id => hidden.delete(id),
        Settings_inputFocus() {}, Settings_ScrollTableReset() {}, Settings_RemoveInputFocus() {}
    };
    load('Settings.js', 'Settings_init', ctx)();
    assert.ok(hidden.has('top_lable_etc'));
    assert.equal(hints.label_thumb, 'Back');
    load('Settings.js', 'Settings_exit', ctx)();
    assert.ok(!hidden.has('top_lable_etc'));
    assert.equal(hints.label_thumb, 'Options');
});

test('preview uptime uses a real live start and excludes reruns, missing dates, VODs and clips', () => {
    const calls = [];
    const ctx = {
        Android: {StartScreensPlayer: (...args) => calls.push(args.slice(-3))},
        STR_LIVE: 'Live', STR_RERUN: 'Rerun',
        Play_FixQualities: value => value, Settings_Obj_default: () => 0
    };
    ctx.OSInterface_PreviewLabel = load('OSInterface.js', 'OSInterface_PreviewLabel', ctx);
    ctx.OSInterface_PreviewViewers = load('OSInterface.js', 'OSInterface_PreviewViewers', ctx);
    const start = ctx.OSInterface_PreviewStartedAt = load('OSInterface.js', 'OSInterface_PreviewStartedAt', ctx);
    const launch = load('OSInterface.js', 'OSInterface_StartScreensPlayer', ctx);
    assert.equal(start(null), 0);
    assert.equal(start({12: 'invalid'}), 0);
    assert.equal(start({12: Date.now() + 60000}), 0);
    const stream = {4: '1,234', 12: '2025-05-06T00:00:00Z'};
    for (const type of [1, 2, 3]) launch('', '', 0, 10, 10, 10, 720, type, stream);
    assert.deepEqual(calls, [['LIVE', '1,234', Date.parse(stream[12])], ['', '', 0], ['', '', 0]]);
    stream[8] = true;
    stream[4] = 0;
    launch('', '', 0, 10, 10, 10, 720, 1, stream);
    assert.deepEqual(calls.at(-1), ['RERUN', '0', 0]);
});

test('preview errors are scoped to the thumbnail and clear on focus change or timeout', () => {
    let notice, timer;
    const image = {parentElement: {appendChild: el => { notice = el; }}};
    const ctx = {
        STR_SPACE_HTML: '&nbsp;', STR_BR: '<br>',
        document: {createElement: () => ({})}, Main_RemoveElement: () => { notice = null; },
        Main_clearTimeout: () => { timer = null; }, Main_setTimeout: cb => { timer = cb; return 1; },
        Play_PreviewNotice: null, Play_PreviewNoticeTimer: null,
        ScreenObj: {1: {ids: ['', 'img_'], posY: 1, posX: 2}},
        Main_getElementById: id => id === 'img_1_2' ? image : null, Main_RemoveClassWithEle() {}
    };
    for (const name of ['Play_ClearPreviewNotice', 'Play_ShowPreviewNotice', 'Play_CheckIfIsLiveCleanEnd']) {
        ctx[name] = load('Play.js', name, ctx);
    }
    const warn = load('Screens.js', 'Screens_LoadPreviewWarn', ctx);
    warn('The live stream has ended', 1, 4000);
    assert.equal(notice.textContent, 'The live stream has ended');
    assert.equal(notice.className, 'preview_notice');
    timer();
    assert.equal(notice, null);
    warn('Preview&nbsp;ended<br>Try again', 1, 4000);
    assert.equal(notice.textContent, 'Preview ended\nTry again');
    ctx.Play_CheckIfIsLiveCleanEnd();
    assert.equal(notice, null);
    assert.equal(timer, null);
});

test('Following header has both instructions and the inset only shows refresh age', () => {
    const html = fs.readFileSync(path.join(__dirname, '../app/index.html'), 'utf8');
    const header = html.slice(html.indexOf('id="following_header"'), html.indexOf('id="scenefeed"'));
    for (const id of ['following_title', 'side_panel_back_main_menu', 'side_panel_feed_refresh']) {
        assert.ok(header.includes('id="' + id + '"'));
        assert.equal(html.split('id="' + id + '"').length, 2);
    }
    const target = {};
    load('Sidepannel.js', 'Sidepannel_SetLastRefreshUpDiv', {
        Sidepannel_PosCounter: {setAttribute(key, value) { target[key] = value; }},
        STR_LAST_REFRESH: 'Last refreshed: ', Play_timeDay: () => '7m'
    })(420000);
    assert.equal(target['data-refresh'], 'Last refreshed: 7m');
});

test('Following refresh fires once per Right hold and cancels on release or focus loss', () => {
    let callback, refreshes = 0;
    const ctx = vm.createContext({
        Sidepannel_RefreshTimer: null, UserLiveFeed_loadingData: [false], UserLiveFeedobj_UserLivePos: 0,
        UserLiveFeed_RefreshLive: () => refreshes++, Sidepannel_isShowingUserLive: () => true,
        Main_setTimeout(fn, ms) { assert.equal(ms, 500); callback = fn; return 1; },
        Main_clearTimeout() { callback = null; }, Main_addEventListener() {}, Main_removeEventListener() {},
        window: {addEventListener() {}, removeEventListener() {}}
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../app/general/TVKeyValue.js'), 'utf8'), ctx);
    for (const name of ['Sidepannel_ReleaseRefresh', 'Sidepannel_HoldRefresh', 'Sidepannel_handleKeyDown']) {
        ctx[name] = load('Sidepannel.js', name, ctx);
    }
    const press = () => ctx.Sidepannel_handleKeyDown({keyCode: ctx.KEY_RIGHT});
    const release = () => ctx.Sidepannel_ReleaseRefresh({type: 'keyup', keyCode: ctx.KEY_RIGHT});
    press();
    release();
    assert.equal(callback, null);
    assert.equal(refreshes, 0);
    press();
    const first = callback;
    press();
    assert.equal(callback, first);
    callback();
    press();
    assert.equal(callback, first);
    assert.equal(refreshes, 1);
    release();
    press();
    ctx.Sidepannel_ReleaseRefresh({type: 'blur'});
    assert.equal(callback, null);
    ctx.UserLiveFeed_loadingData[0] = true;
    press();
    callback();
    assert.equal(refreshes, 1);
});

test('chat resize badge starts hidden and leaves no text after timeout', () => {
    const html = fs.readFileSync(path.join(__dirname, '../app/index.html'), 'utf8');
    assert.match(html, /id="play_chat_dialog" class="hide"/);
    let visible = false, label, expire;
    const ctx = {
        Main_ShowElement: () => { visible = true; },
        Main_HideElement: () => { visible = false; },
        Main_textContent: (_, text) => { label = text; },
        Play_ChatBackgroundID: 0,
        Main_setTimeout(callback, ms) {
            assert.equal(ms, 1000);
            expire = callback;
        }
    };
    ctx.Play_hideChatBackgroundDialog = load('Play.js', 'Play_hideChatBackgroundDialog', ctx);
    load('Play.js', 'Play_showChatBackgroundDialog', ctx)('Size 25%');
    assert.equal(visible, true);
    assert.equal(label, 'Size 25%');
    expire();
    assert.equal(visible, false);
    assert.equal(label, '');
});

test('Android fullscreen restore survives a zero-sized WebView and measures once ready', () => {
    const style = {}, frames = [], listeners = {};
    const window = {
        innerWidth: 0, innerHeight: 0, screen: {width: 1920, height: 1080},
        requestAnimationFrame: fn => frames.push(fn),
        addEventListener: (event, fn) => { listeners[event] = fn; }
    };
    const ctx = {
        window, document: {body: {style}}, Main_IsOn_OSInterface: true,
        BrowserTestSetVideoSize() {}, Main_getElementById() {}, Main_innerHTML() {}
    };
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../app/general/resize.js'), 'utf8'), ctx);
    ctx.calculateFontSize();
    assert.equal(style.width, '1920px');
    assert.equal(style.fontSize, '29px');
    frames.shift()();
    assert.equal(frames.length, 0);
    window.innerWidth = 1280;
    window.innerHeight = 720;
    listeners.resize();
    listeners.resize();
    assert.equal(frames.length, 1);
    frames.shift()();
    assert.equal(style.height, '720px');
    assert.equal(style.width, '1280px');
    assert.equal(ctx.waitingForViewport, false);
});

test('OK toggles only the selected audio channel and applies it once', () => {
    const enabled = [1, 0, 1, 0];
    let applies = 0;
    const toggle = load('PlayEtc.js', 'Play_toggleChannelAudio', {
        Play_audio_enable: enabled, OSInterface_SetAudioEnabled() {}, Play_SetAudioIcon() {},
        OSInterface_ApplyAudio() { applies++; }
    });
    const channel = {audioIndex: 1, enterKey: toggle, bottomArrows() {}, setLabel() {}};
    const press = load('PlayEtc.js', 'Play_BottomOptionsPressed', {Play_controls: [channel], Play_PanelCounter: 0});
    press(1);
    assert.deepEqual(enabled, [1, 1, 1, 0]);
    press(1);
    assert.deepEqual(enabled, [1, 0, 1, 0]);
    assert.equal(applies, 2);
});

test('background alerts preserve legacy choices and only prompt for explicit overlay selection', () => {
    const calls = [];
    let mode = 0, active = true;
    const update = load('Settings.js', 'Settings_notification_background', {
        Settings_Obj_default: () => mode,
        Settings_notification_check_any_enable: () => active,
        OSInterface_upNotificationState: (...args) => calls.push(args),
        OSInterface_hasNotificationPermission: () => true
    });
    update();
    mode = 1;
    update(true);
    mode = 2;
    update();
    update(true);
    active = false;
    update();
    assert.deepEqual(calls, [
        [false, false, false], [true, false, false], [true, true, false],
        [true, true, true], [false, true, false]
    ]);
});

test('live end dialog and previews share the same wording', () => {
    const ctx = {
        Settings_AppLang: 'en_US', STR_LIVE_STREAM: 'live stream', STR_IS_OFFLINE: ' has ended',
        STR_LIVE: 'Live', STR_BR: '<br>', STR_STREAM_END: '', STR_SPACE_HTML: ' ', STR_FORBIDDEN: 'Restricted', STR_IS_SUB_ONLY_ERROR: ' is sub-only content.',
        Play_data: { data: [0, 'forsen'] }, Play_EndTextCounter: 5, Play_EndTextID: null,
        Main_ReplaceLargeFont: text => text, Play_isEndDialogVisible: () => false, Main_setTimeout: () => null,
        Main_innerHTML: (id, text) => { ctx.heading = text.split('<br>')[0]; }
    };
    ctx.Play_LiveEnded = load('Play.js', 'Play_LiveEnded', ctx);
    const preview = load('Play.js', 'Play_CheckIfIsLiveGetError', ctx);
    load('PlayEtc.js', 'Play_EndText', ctx)(1);
    assert.equal(ctx.heading, "forsen's live stream has ended");
    assert.equal(preview({}, false, 'forsen'), ctx.heading);
    assert.equal(preview({}, false), 'The live stream has ended');
    assert.equal(preview({ status: 1 }, false), 'live stream is sub-only content.');
    assert.equal(preview({ status: 403 }, false, 'forsen'), 'forsen Live<br>Restricted');
});

test('chat checks local and synced blocks, preferring sender IDs over names', () => {
    const ctx = {
        AddUser_UsernameArray: [{id: 'a'}], AddUser_IsUserSet: () => ctx.AddUser_UsernameArray.length > 0,
        Main_values_History_data: {a: {blocked: {channel: {12: {data: ['blocked_login']}}}}},
        TwitchBlocks_Has: id => id === '34', TwitchBlocks_Combined: local => ({...local, 34: {data: ['remote']}})
    };
    for (const name of ['Screens_LocalChannelBlocked', 'Screens_getChannelIsBlocked', 'Screens_ChatBlocked'])
        ctx[name] = load('Screens.js', name, ctx);
    ctx.ChatLive_IsBlocked = load('ChatLive.js', 'ChatLive_IsBlocked', ctx);
    const msg = {prefix: 'Blocked_Login!user@host', tags: {'display-name': 'Other'}};
    assert.equal(ctx.ChatLive_IsBlocked(msg), true);
    msg.tags['user-id'] = '56';
    assert.equal(ctx.ChatLive_IsBlocked(msg), false);
    for (const id of ['12', '34']) {
        msg.tags['user-id'] = id;
        assert.equal(ctx.ChatLive_IsBlocked(msg), true);
        load('ChatLive.js', 'ChatLive_CheckIfSub', ctx)(msg, 0);
        load('ChatLive.js', 'ChatLive_LineAdd', ctx)({senderId: id});
    }
    assert.equal(ctx.Screens_ChatBlocked(null, 'REMOTE'), true);
    ctx.AddUser_UsernameArray = [];
    assert.equal(ctx.ChatLive_IsBlocked(msg), false);
});

test('User Menu warns while signed out and Live remains available', () => {
    let hidden = 0, opened = null, warned = null;
    let hasToken = false;
    const ctx = {
        Main_HasNativeDialogs: () => false, Main_values: {Sidepannel_IsUser: false},
        Sidepannel_Sidepannel_Pos: 2,
        Main_ForYou: 27,
        STR_USER_MENU_NO_USER: 'To access your user account controls, you need to be logged in.',
        STR_FOR_YOU_NO_USER: 'To access recommended streams, you need to be logged in.',
        AddUser_IsUserSet: () => hasToken,
        AddUser_UserHasToken: () => hasToken,
        Sidepannel_Hide: () => { hidden++; },
        Sidepannel_Go: screen => { opened = screen; },
        Main_showWarningDialog: msg => { warned = msg; }
    };
    const keyEnter = load('Sidepannel.js', 'Sidepannel_KeyEnter', ctx);
    keyEnter();
    assert.equal(hidden, 0);
    assert.equal(opened, null);
    assert.equal(warned, 'To access your user account controls, you need to be logged in.');
    ctx.Sidepannel_Sidepannel_Pos = 4;
    ctx.Main_Live = 1;
    keyEnter();
    assert.equal(hidden, 1);
    assert.equal(opened, 1);
});

test('Following is selected with OK, skips the blocked row and keeps user navigation intact', () => {
    let opens = 0, warnings = 0, signedIn = false;
    const ctx = vm.createContext({
        Main_HasNativeDialogs: () => false, Main_values: {Sidepannel_IsUser: false}, Sidepannel_Sidepannel_Pos: 2,
        Sidepannel_RemoveFocusMain() {}, Sidepannel_AddFocusMain() {},
        AddUser_UserHasToken: () => signedIn, Sidepannel_ShowNoUserWarning: () => warnings++,
        Sidepannel_StartFeed: () => opens++, Main_removeEventListener() {}, Sidepannel_handleKeyDownMain: null
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../app/general/TVKeyValue.js'), 'utf8'), ctx);
    for (const name of ['Sidepannel_handleKeyDownMain', 'Sidepannel_handleMainKey', 'Sidepannel_KeyEnter', 'Sidepannel_OpenFollowing', 'Sidepannel_SelectFollowing']) {
        ctx[name] = load('Sidepannel.js', name, ctx);
    }
    const press = keyCode => ctx.Sidepannel_handleKeyDownMain({keyCode});
    press(ctx.KEY_LEFT);
    assert.equal(warnings, 0);
    press(ctx.KEY_DOWN);
    assert.equal(ctx.Sidepannel_Sidepannel_Pos, 14);
    press(ctx.KEY_ENTER);
    assert.equal(warnings, 1);
    assert.equal(opens, 0);
    signedIn = true;
    press(ctx.KEY_ENTER);
    assert.equal(opens, 1);
    press(ctx.KEY_DOWN);
    assert.equal(ctx.Sidepannel_Sidepannel_Pos, 4);
    press(ctx.KEY_UP);
    assert.equal(ctx.Sidepannel_Sidepannel_Pos, 14);
    press(ctx.KEY_UP);
    assert.equal(ctx.Sidepannel_Sidepannel_Pos, 2);
    ctx.Sidepannel_Sidepannel_Pos = 4;
    press(ctx.KEY_DOWN);
    assert.equal(ctx.Sidepannel_Sidepannel_Pos, 6);
    press(ctx.KEY_UP);
    assert.equal(ctx.Sidepannel_Sidepannel_Pos, 4);
    ctx.Sidepannel_Sidepannel_Pos = 8;
    press(ctx.KEY_DOWN);
    assert.equal(ctx.Sidepannel_Sidepannel_Pos, 10);
    ctx.Main_values.Sidepannel_IsUser = true;
    press(ctx.KEY_UP);
    assert.equal(ctx.Sidepannel_Sidepannel_Pos, 9);
    ctx.Sidepannel_Sidepannel_Pos = 3;
    press(ctx.KEY_DOWN);
    assert.equal(ctx.Sidepannel_Sidepannel_Pos, 4);
});

test('Following count uses only a completed feed for the current account', () => {
    let label;
    const ctx = {
        UserLiveFeedobj_UserLivePos: 0, UserLiveFeedobj_LiveFeedOldUserName: 'a',
        AddUser_UsernameArray: [{name: 'a'}], AddUser_UserHasToken: () => true,
        UserLiveFeed_lastRefresh: [1], UserLiveFeed_loadingData: [false], UserLiveFeed_status: [true],
        Sidepannel_GetSize: () => 12, Main_textContent: (id, value) => { label = value; }
    };
    const update = load('Sidepannel.js', 'Sidepannel_UpdateFollowingCount', ctx);
    update();
    assert.equal(label, '12');
    ctx.AddUser_UsernameArray[0].name = 'b';
    update();
    assert.equal(label, '');
    ctx.AddUser_UsernameArray = [];
    ctx.AddUser_UserHasToken = () => false;
    update();
    assert.equal(label, '');
});

test('collapsed sidebar keeps the fixed rail and current destination visible', () => {
    const css = fs.readFileSync(path.join(__dirname, '../app/styles/sttv-m3e.css'), 'utf8');
    const collapsed = css.split('}').filter(rule => rule.includes('body:not(.drawer_open)'));
    assert.ok(collapsed.some(rule => rule.includes('#side_panel_movel') && rule.includes('translateX(-')));
    for (const rule of collapsed.filter(rule => rule.includes('#side_panel_fix'))) {
        assert.doesNotMatch(rule, /translateX\(-|visibility:\s*hidden|display:\s*none|opacity:\s*0\b/);
    }
    assert.match(css, /\.side_panel_new_icons_start\s*\{[^}]*background:\s*var\(--selected\)/);
});

test('live browsing and Live History cards show the same avatar and single viewer count', () => {
    const ctx = {
        Main_Live: 1, Main_Featured: 3, Main_UserLive: 7, Main_ForYou: 27, Main_HistoryLive: 21,
        Main_randomImg: '', Main_VideoSize: '640x360', STR_LIVE: 'Live', STR_RERUN: 'Rerun',
        STR_PLAYING: 'Playing ', STR_FOR: 'for ', STR_SINCE: 'Since ', STR_SPACE_HTML: ' ',
        Main_GetViewerStrings: () => 'viewers', Main_LanguageBadge: () => '',
        Main_ReplaceLargeFont: s => s, twemoji: {parse: s => s}, ScreenObj: {}
    };
    for (const fn of ['Screens_BrowseLive', 'Screens_BrowseAvatar', 'Screens_createCellLive']) {
        ctx[fn] = load('Screens.js', fn, ctx);
    }
    const ids = Array.from({length: 13}, (_, i) => 'row' + i + '_');
    const data = ['preview', 'Sky', 'Title', 'Game', '1,456', 'EN', 'sky', 'id', false, '', false, '0m', 0, 1456];
    for (const key of [1, 3, 7, 21]) {
        ctx.ScreenObj[key] = {DataObj: {}, thumbclass: 'holder', img_404: 'fallback'};
        const html = ctx.Screens_createCellLive('0', ids, data, key);
        assert.equal(html.split('1,456').length, 2);
        assert.equal(html.split('id="row10_0"').length, 2);
        assert.match(html, /browse_viewers/);
        assert.match(html, /browse_avatar/);
        assert.doesNotMatch(html, /Playing Game/);
    }
    assert.doesNotMatch(ctx.Screens_BrowseAvatar('X', 'https://bad/" onload="evil'), /<img/);
});

test('Live puts Front Page first, filters mature entries and deduplicates across both APIs and pages', () => {
    const screen = {seenChannels: Object.create(null)};
    const merge = load('ScreensObj.js', 'ScreensObj_MergeLive', {ScreensObj_CheckIsMature: row => !row.isMature});
    const featured = id => ({stream: {id: 'stream-' + id, broadcaster: {id}}});
    screen.frontRows = [featured('b'), featured('a'), featured('b'), null, {stream: null}];
    const adult = featured('c');
    adult.stream.isMature = true;
    const first = merge(screen, [{user_id: 'a'}, {user_id: 'd'}, adult, featured('b')]);
    assert.deepEqual(Array.from(first, row => row.user_id || row.stream.broadcaster.id), ['b', 'a', 'd']);
    assert.deepEqual(Array.from(merge(screen, [featured('d'), featured('e')]), row => row.stream.broadcaster.id), ['e']);
});

test('Live waits briefly for Front Page and ignores late responses after refresh', () => {
    let timeout;
    const results = [];
    const ctx = vm.createContext({
        ScreenObj: {1: {}}, Main_Live: 1, Main_clearTimeout() {},
        Main_setTimeout: fn => { timeout = fn; },
        Screens_HttpResultStatus: result => results.push([result.status, ctx.ScreenObj[1].frontRows.length])
    });
    for (const name of ['Screens_FrontPageResult', 'Screens_LiveResult', 'Screens_FinishLive']) {
        ctx[name] = load('Screens.js', name, ctx);
    }
    const front = {status: 200, responseText: JSON.stringify({data: {featuredStreams: [{}]}})};
    ctx.Screens_LivePending = {generation: 1, rows: null};
    ctx.Screens_LiveResult({status: 200}, 1, 1);
    assert.equal(results.length, 0);
    ctx.Screens_FrontPageResult(front, 1, 1);
    timeout();
    ctx.Screens_LivePending = {generation: 2, rows: null};
    ctx.Screens_FrontPageResult(front, 1, 1);
    ctx.Screens_LiveResult({status: 200}, 1, 2);
    timeout();
    ctx.Screens_FrontPageResult(front, 1, 2);
    ctx.Screens_LivePending = {generation: 3, rows: null};
    ctx.Screens_FrontPageResult({status: 500}, 1, 3);
    ctx.Screens_LiveResult({status: 200}, 1, 3);
    assert.deepEqual(results, [[200, 1], [200, 0], [200, 0]]);
});

test('signed-in Live ranks Helix rows with follows and history after Front Page, without leaking to guests', () => {
    const ctx = {
        AddUser_UserHasToken: () => true, AddUser_UsernameArray: [{id: 'me'}],
        Main_values_History_data: {me: {live: [{date: Date.now(), data: {14: 'favorite'}}]}},
        Main_HistoryLive: 21, ScreenObj: {21: {histPosX: [0, 0]}}, Main_ContentLang: 'en',
        AddUser_IsUserSet: () => true, Screens_getChannelIsBlocked: id => id === 'blocked',
        Screens_getGameIsBlocked: () => false, ScreensObj_CheckIsMature: row => !row.is_mature
    };
    for (const name of ['ScreensObj_RankForYou', 'ScreensObj_PersonalizeLive', 'ScreensObj_MergeLive']) {
        ctx[name] = load('ScreensObj.js', name, ctx);
    }
    const row = id => ({id: 'live-' + id, user_id: id, language: 'en'});
    const edge = id => ({stream: {id: 'live-' + id, broadcaster: {id, language: 'en'}}});
    const rows = ['popular', 'favorite', 'front', 'friend', 'blocked'].map(row);
    const screen = {account: 'me', frontRows: [edge('front')], seenChannels: Object.create(null)};
    const ranked = ctx.ScreensObj_PersonalizeLive(screen, rows, [edge('friend')]);
    const combined = ctx.ScreensObj_MergeLive(screen, ranked);
    assert.deepEqual(Array.from(combined, cell => cell.user_id || cell.stream.broadcaster.id), ['front', 'friend', 'favorite', 'popular']);
    assert.equal(combined[2], rows[1]);
    ctx.AddUser_UsernameArray = [{id: 'someone-else'}];
    assert.equal(ctx.ScreensObj_PersonalizeLive(screen, rows, [edge('friend')]), rows);
    ctx.AddUser_UserHasToken = () => false;
    assert.equal(ctx.ScreensObj_PersonalizeLive(screen, rows, [edge('friend')]), rows);
});

test('Live resolves short and held remote presses once, and cancels on focus loss', () => {
    let timeout, release, blur;
    const events = [];
    const ctx = {
        Main_Live: 1, KEY_ENTER: 13, KEY_LEFT: 37, KEY_UP: 38, Screens_GridPress: null, Screens_NativeOptions: null,
        Main_CantClick: () => false, Main_keyClickDelayStart() {}, Screens_IsInUse: () => true,
        Screens_ObjNotNull: () => true, ScreenObj: {1: {posX: 0, key_play: () => events.push('play')}},
        Main_setTimeout(fn) { timeout = fn; return 1; }, Main_clearTimeout() { timeout = null; },
        window: {addEventListener(name, fn) {blur = fn;}, removeEventListener() {blur = null;}},
        Main_addEventListener(name, fn) {release = fn;}, Main_removeEventListener() {release = null;},
        Screens_OpenSidePanel: () => events.push('sidebar'), Screens_KeyLeftRight: () => events.push('left'),
        Screens_KeyUpDownClick: () => events.push('up'), Main_ReloadScreen: () => events.push('refresh'),
        Screens_ThumbOptionStart: () => events.push('options')
    };
    for (const fn of ['Screens_ClearGridPress', 'Screens_GridRelease', 'Screens_GridKeyDown', 'Screens_handleKeyDown']) {
        ctx[fn] = load('Screens.js', fn, ctx);
    }
    for (const [keyCode, held] of [[13, false], [38, false], [13, true], [38, true], [37, false], [37, false]]) {
        ctx.Screens_handleKeyDown(1, {keyCode});
        release({keyCode: 40});
        if (held) timeout();
        ctx.Screens_handleKeyDown(1, {keyCode, repeat: true});
        release({keyCode});
        assert.equal(timeout, null);
        assert.equal(blur, null);
        if (keyCode === 37) ctx.ScreenObj[1].posX = 1;
    }
    ctx.Screens_handleKeyDown(1, {keyCode: 13});
    const late = timeout;
    blur();
    late();
    assert.equal(release, null);
    assert.deepEqual(events, ['play', 'up', 'options', 'refresh', 'sidebar', 'left']);
});

test('Live native results are scoped to one menu, channel, account and offered choices', () => {
    const calls = [];
    const ctx = {
        Main_values: {Main_Go: 1}, Main_Live: 1, Main_ChannelVod: 15, Main_ChannelClip: 16,
        ScreenObj: {1: {}}, Main_addEventListener() {}, Screens_ObjNotNull: () => true,
        AddUser_IsUserSet: () => true, AddUser_UsernameArray: [{id: 'a'}], Screens_GetObj: () => ({14: 'x'}),
        Screens_LoadPreview: () => calls.push('resume'), Screens_OpenChannel: (_, tab) => calls.push(tab),
        Screens_ThumbOptionPosXArrays: [], Screens_ThumbOptionDialogHide: () => calls.push(ctx.Screens_ThumbOptionPosY),
        Screens_canFollow: false, Screens_FollowUnfollow: () => calls.push('follow')
    };
    ctx.Screens_OptionIdentity = load('Screens.js', 'Screens_OptionIdentity', ctx);
    const callback = load('Screens.js', 'Screens_NativeOptionsResult', ctx);
    const dispatch = load('Main.js', 'Main_NativeResult', ctx);
    function result(session, id, index) {
        if (ctx.Screens_NativeOptions) ctx.Main_NativePending = {session: 7, rows: menu.rows, callback};
        dispatch(session, id, index);
    }
    const menu = {session: 7, key: 1, account: 'a', item: 'x/undefined', rows: [{id: 2}, {id: 7, values: ['a', 'b']}, {id: 9}, {id: 10}]};
    ctx.Screens_NativeOptions = menu;
    result(6, 9, 0);
    assert.equal(ctx.Screens_NativeOptions, menu);
    for (const [id, index] of [[9, 0], [10, 0], [7, 1], [7, 2], [3, 0], [-1, 0], [2, 0]]) {
        ctx.Screens_NativeOptions = menu;
        result(7, id, index);
        result(7, id, index);
    }
    for (const stale of [{account: 'b'}, {item: 'y/undefined'}]) {
        ctx.Screens_NativeOptions = {...menu, ...stale};
        result(7, 9, 0);
    }
    assert.equal(ctx.Screens_ThumbOptionPosXArrays[7], 1);
    assert.deepEqual(calls, [15, 16, 7, 'resume', 'resume', 'resume', 'resume', 'resume', 'resume']);
});

test('the native bridge sends data as JSON and keeps the WebView fallback available', () => {
    let payload;
    const ctx = {Main_IsOn_OSInterface: true, Android: {}};
    const show = load('OSInterface.js', 'OSInterface_ShowActionDialog', ctx);
    const model = {title: '<b>Channel</b>', rows: [{id: 0, label: 'View'}]};
    assert.equal(show(3, model), false);
    ctx.Android.ShowActionDialog = (session, menu) => { payload = [session, JSON.parse(menu)]; };
    assert.equal(show(3, model), true);
    assert.deepEqual(payload, [3, model]);
});

test('native User Menu has exactly four routes and opens My Channel without an intermediate screen', () => {
    let model, choose;
    const calls = [];
    const account = {id: 'a', display_name: 'My display', name: 'mylogin', access_token: 'demo-secret'};
    const ctx = {
        Main_values: {Main_Go: 4, HistoryPos: 1}, AddUser_UsernameArray: [account], Main_History: [21, 22, 23],
        Main_ChannelContent: 14, Main_ChannelVod: 15, Main_ChannelClip: 16, Main_UserChannels: 10, Main_Blocked: 25,
        STR_USER_MENU: 'User Menu', STR_USER_CHANNEL: 'Following channels', STR_USER_MY_CHANNEL: 'My Channel',
        STR_HISTORY: 'History', STR_BLOCKED: 'Blocked', AddUser_UserHasToken: () => true, AddUser_UserIsSet: () => true,
        Main_NativeOpen(menu, result) { model = menu; choose = result; },
        Sidepannel_Go(key) {calls.push(key);}, Main_ExitCurrent() {}, Main_SwitchScreen() {calls.push(ctx.Main_values.Main_Go);}
    };
    ctx.Users_ViewChannel = load('Users.js', 'Users_ViewChannel', ctx);
    const open = load('Users.js', 'Users_NativeMenu', ctx);
    for (const id of [0, 2, 3, 1]) {
        open();
        assert.deepEqual(Array.from(model.rows, row => row.label), ['Following channels', 'My Channel', 'History', 'Blocked']);
        assert.ok(!JSON.stringify(model).includes('demo-secret'));
        choose(id);
    }
    assert.deepEqual(calls, [10, 22, 25, 14]);
    assert.equal(ctx.Main_values.Main_BeforeChannel, 4);
});

function settingsRuntime() {
    const ctx = vm.createContext({
        Main_IsOn_OSInterface: true, Main_isTV: true, Android: {ShowAppUpdates() {}}, Main_GetAppImageUrl: name => name,
        Main_innerHTML() {}, Play_timeS: String, Main_addEventListener() {}, Main_removeEventListener() {},
        Main_NativeText: load('Main.js', 'Main_NativeText'), Main_A_includes_B: (s, find) => s.includes(find),
        Main_NativeOpen(menu, callback) { ctx.menu = menu; ctx.choose = callback; return 1; }
    });
    for (const file of ['languages/0_Strings', 'languages/default', 'languages/en_US', 'specific/Settings']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '../app', file + '.js'), 'utf8'), ctx, {filename: file});
    }
    ctx.en_USLang();
    ctx.DefaultLang();
    ctx.Settings_SetSettings();
    for (const setting of Object.values(ctx.Settings_value)) setting.defaultValue = Math.max(0, setting.defaultValue - 1);
    return ctx;
}

test('Language flags uses localized choices in both Settings UIs and Back discards edits', () => {
    const ctx = settingsRuntime();
    ctx.Settings_NativeActive = true;
    ctx.Settings_NativeRoot();
    const ui = ctx.Settings_value_keys.indexOf('ui_opt');
    assert.ok(ui >= 0);
    ctx.choose(ui);
    const flags = ctx.menu.rows.find(row => row.label.startsWith('Language flags'));
    assert.match(flags.label, /·    Yes$/);
    assert.equal(ctx.Settings_Obj_values('language_flags'), 'Yes');
    ctx.choose(flags.id);
    assert.deepEqual(Array.from(ctx.menu.rows, row => row.label), ['No', '✓   Yes']);
    ctx.choose(-1);
    assert.equal(ctx.Settings_Obj_values('language_flags'), 'Yes');
    ctx.choose(flags.id);
    const writes = [];
    ctx.Main_setItem = (key, value) => writes.push([key, value]);
    ctx.Main_textContent = () => {};
    ctx.Settings_SetarrowsKey = () => {};
    ctx.Settings_SetLanguageFlags = () => {};
    ctx.choose(0);
    assert.deepEqual(writes, [['language_flags', 1]]);
    assert.equal(ctx.Settings_Obj_values('language_flags'), 'No');
});

test('native Settings opens each preference group and restores the highlighted parent', () => {
    const ctx = settingsRuntime();
    Object.assign(ctx, {GDriveConfig: {}, GDriveFileName: 'test', Main_getElementById() {return null;},
        Settings_NativeActive: true});
    ctx.Settings_NativeRoot();
    const root = ctx.menu;
    assert.equal(root.rows.length, ctx.Settings_positions_length);
    for (const row of root.rows) {
        const key = ctx.Settings_value_keys[row.id];
        if (['app_updates', 'blocked_codecs'].includes(key)) continue;
        assert.ok(row.label && !row.label.includes('undefined'), key);
        ctx.choose(row.id);
        assert.notEqual(ctx.menu, root, key);
        assert.ok(ctx.menu.title && ctx.menu.rows.length, key);
        for (const child of ctx.menu.rows) {
            assert.ok(child.label && !child.label.includes('undefined'), key + ' ' + child.label);
        }
        ctx.choose(-1);
        assert.equal(ctx.menu.title, 'Settings', key);
        assert.equal(ctx.menu.focus, row.id);
    }
});

test('Games, clips, VODs, history and channel cards offer only relevant actions', () => {
    for (const [key, type] of [[4, 3], [6, 2], [5, 1], [21, 0], [10, 4]]) {
        let menu;
        const data = Array(19).fill('');
        data[1] = 'Name'; data[2] = 'channel'; data[3] = 'Game'; data[4] = 'Creator';
        data[7] = 'item'; data[14] = 'abc'; data[16] = '123'; data[18] = '123';
        const ctx = {
            Main_HasNativeDialogs: () => true, Screens_values_Play_data: data, Main_History: [21, 22, 23],
            ScreenObj: {[key]: {screenType: type, posY: 0, histPosXName: type < 3, setTODialog() {}}},
            Main_NativeOpen(m) {menu = m; return 1;}, AddUser_IsUserSet: () => true, AddUser_UserHasToken: () => true,
            AddUser_UsernameArray: [{id: 'test'}], Screens_ThumbFollowHistory: 'setting',
            Main_removeEventListener() {}, Screens_ClearGridPress() {}, Main_NativeText: String,
            Screens_OptionIdentity: load('Screens.js', 'Screens_OptionIdentity'), Screens_NativeOptionsResult() {},
            Screens_ThumbOptionArrays: Array(9).fill(['a', 'b']), Screens_ThumbOptionPosXArrays: Array(9).fill(0),
            Main_getElementById() {return {textContent: 'Label'};}, STR_OPEN_CHANNEL: 'Channel', STR_OPEN_GAME: 'Game',
            STR_THUMB_OPTIONS: 'Options', STR_CHECK_FOLLOW: 'Follow', STR_VIDEOS: 'Videos', STR_CLIPS: 'Clips',
            STR_BLOCK_OVERWRITE: 'Show blocked', STR_CONTENT_LANG: 'Language', STR_GO_TO: 'Go', STR_CANCEL: 'Cancel',
            STR_DELETE_FROM_HISTORY: 'Remove'
        };
        assert.ok(load('Screens.js', 'Screens_ShowNativeOptions', ctx)(key));
        const ids = Array.from(menu.rows, item => item.id);
        assert.equal(ids.includes(0), type !== 3);
        assert.equal(ids.includes(1), type !== 4);
        assert.equal(ids.includes(3), type !== 3);
        assert.equal(ids.includes(4), type !== 4);
        assert.equal(ids.includes(6), type < 3);
        assert.equal(ids.includes(11), key === 21);
    }
});

test('missing Live, Following and channel images batch by ID and reject stale or unsafe URLs', () => {
    const requests = [], images = {};
    const live = id => ({14: id});
    const screen = {screenType: 0, row_id: 1, ColumnsCount: 3, Cells: [], ids: ['', '', '', 'card_'],
        DataObj: {'0_0': live('22'), '0_1': live('44'), '0_2': {14: '33', 9: 'https://cdn/existing'}}};
    screen.Cells[0] = {children: [0, 1, 2].map(x => ({id: 'card_0_' + x, querySelector: () => ({
        appendChild(img) {images[x] = img;}
    })}))};
    const drawer = {0: live('12')};
    const ctx = {
        ScreenObj: {1: screen}, Screens_AvatarBatches: {}, Screens_AvatarSequence: 0,
        UserLiveFeed_DataObj: [drawer], UserLiveFeedobj_UserLivePos: 0, UserLiveFeed_side_ids: ['', 'pic_'],
        Main_getElementById: id => (images[id] = {}), document: {createElement: () => ({})},
        Main_helix_api: 'helix/', BaseXmlHttpGet(url, success, fail, key, seq) {
            requests.push({url, done: data => success(JSON.stringify({data}), key, seq)});
        }
    };
    for (const name of ['Screens_LoadAvatars', 'Screens_AvatarsReady', 'Screens_AvatarsFailed']) ctx[name] = load('Screens.js', name, ctx);
    ctx.Screens_LoadAvatars(1, 0);
    assert.equal(requests[0].url, 'helix/users?id=22&id=44');
    requests[0].done([{id: '44', profile_image_url: 'https://cdn/44'}, {id: '22', profile_image_url: 'javascript:bad'}]);
    assert.equal(images[1].src, 'https://cdn/44');
    assert.equal(images[0], undefined);
    ctx.Screens_LoadAvatars(1, 0);
    screen.DataObj = {'0_0': live('22')};
    requests[1].done([{id: '22', profile_image_url: 'https://cdn/22'}]);
    assert.equal(images[0], undefined);
    ctx.Screens_LoadAvatars(-1, 0);
    requests[2].done([{id: '12', profile_image_url: 'https://cdn/12'}]);
    assert.equal(images.pic_0.src, 'https://cdn/12');
    const picture = {};
    screen.screenType = 4;
    screen.DataObj = {'0_0': {1: '66'}};
    screen.Cells[0].children[0].querySelector = () => picture;
    ctx.Screens_LoadAvatars(1, 0);
    requests[3].done([{id: '66', profile_image_url: 'https://cdn/66'}]);
    assert.equal(picture.src, 'https://cdn/66');
    assert.deepEqual(ctx.Screens_AvatarBatches, {});
});

test('credit reader keeps destinations and badge names without raw Markdown', () => {
    const format = load('Main.js', 'Main_FormatNotice');
    const source = fs.readFileSync(path.join(__dirname, '../ATTRIBUTION.md'), 'utf8');
    const body = format(source);
    assert.match(body, /^ARTWORK CREDITS/);
    assert.match(body, /\[EN\]/);
    assert.doesNotMatch(body, /\]\(/);
    for (const match of source.matchAll(/\]\(([^)]+)\)/g)) assert.ok(body.includes(match[1]));
});

test('native range ignores Back, unchanged selections and results after navigation', () => {
    let select;
    const ctx = {ScreenObj: {2: {}}, Main_values: {Main_Go: 2}, Main_NativeText: String,
        Main_NativeOpen(menu, done) { select = done; return 1; }};
    const open = load('Screens.js', 'Screens_NativeSelection', ctx);
    const applied = [];
    for (const id of [-1, 0, 1, 2]) {
        open(2, 'Range', ['Day', 'Week', 'Month'], 0, value => applied.push(value));
        if (id === 2) ctx.Main_values.Main_Go = 4;
        select(id);
    }
    assert.deepEqual(applied, [1]);
});

test('native custom colors stage RGB changes until Apply', () => {
    let select, saved;
    const ctx = {Settings_NativeActive: true, STR_COLOR_ARRAY: 'Background,Text,Border,Progress',
        STR_COLORS: 'Colors', STR_APPLY: 'Apply', STR_CANCEL: 'Cancel', STR_CONFIRM: 'Confirm',
        Main_NativeOpen(menu, done) { select = done; }, Settings_NativeGroup() {},
        SettingsColor_NativeApply(pos, rgb) { saved = rgb; }};
    ctx.SettingsColor_Pack = load('SettingsColor.js', 'SettingsColor_Pack');
    ctx.SettingsColor_NativeCustom = load('SettingsColor.js', 'SettingsColor_NativeCustom', ctx);
    const rgb = Array.from({length: 3}, () => [0, 0, 0, 0]);
    ctx.SettingsColor_NativeCustom(rgb, 0);
    select(2);
    select(-1, 0xffffff);
    assert.equal(ctx.SettingsColor_Pack(rgb, 2), 0);
    select(2);
    select(0, 0x8b47df);
    assert.equal(saved, undefined);
    select(4);
    assert.deepEqual(saved.map(row => row[2]), [139, 71, 223]);
});

test('debug builds disable the updater row and refuse manual checks, release keeps its action', () => {
    for (const debug of [true, false]) {
        const ctx = settingsRuntime();
        let opened = 0;
        ctx.Android.IsDebugBuild = () => debug;
        ctx.Android.ShowAppUpdates = () => opened++;
        ctx.Settings_SetSettings();
        ctx.Settings_cursorY = ctx.Settings_value_keys.indexOf('app_updates');
        ctx.Settings_NativeRoot();
        const row = ctx.menu.rows[ctx.Settings_cursorY];
        assert.equal(row.enabled === false, debug);
        if (debug) assert.match(row.detail, /unavailable in debug builds/);
        ctx.Settings_KeyEnter();
        assert.equal(opened, debug ? 0 : 1);
    }
});

test('Clip and Video captions share the Live layout and preserve the progress target without live badges', () => {
    const ctx = {Play_timeS: String, Main_GetViewsStrings: () => ' views', Main_LanguageBadge: String,
        Screens_BrowseAvatar: load('Screens.js', 'Screens_BrowseAvatar')};
    const caption = load('Screens.js', 'Screens_RecordingCaption', ctx);
    for (const clip of [true, false]) {
        const data = {1: clip ? 30 : 'Creator', 4: clip ? 'Creator' : 500, 10: 'A title',
            11: clip ? 'EN' : 30, 5: 'EN', 14: clip ? 500 : 0};
        const html = caption({2: 'name', 8: 'time'}, '0_1', data, clip);
        assert.match(html, /browse_caption recording_caption/);
        assert.match(html, /browse_avatar/);
        assert.match(html, /id="time0_1">30/);
        assert.match(html, /Creator/);
        assert.doesNotMatch(html, /browse_live|browse_viewers/);
    }
});

test('both preview calls preserve the measured image height across the bridge', () => {
    let start, restore;
    const ctx = {Main_IsOn_OSInterface: true, Settings_Obj_default: () => 0, OSInterface_PreviewLabel: () => '',
        OSInterface_PreviewViewers: () => '', OSInterface_PreviewStartedAt: () => 0,
        Android: {StartScreensPlayer(...args) {start = args;}, ScreenPlayerRestore(...args) {restore = args;}}};
    load('OSInterface.js', 'OSInterface_StartScreensPlayer', ctx)('', '', 0, 350, 600, 200, 720, 3, {}, 209);
    load('OSInterface.js', 'OSInterface_ScreenPlayerRestore', ctx)(350, 600, 200, 720, 3, {}, 209);
    assert.deepEqual(start.slice(3, 10), [350, 600, 200, 720, 209, 3, false]);
    assert.deepEqual(restore.slice(0, 7), start.slice(3, 10));
});

test('late responses after leaving account setup are ignored before reading the response', () => {
    const ctx = {AddUser_Attempt: 8, GDriveAttempt: 6};
    for (const name of ['AddUser_getCodeSuccess', 'AddUser_getDeviceCodeSuccess', 'AddUser_getUserTokenSuccess',
        'GDriveGetCodesSuccess', 'GDriveDeviceCodeSuccess', 'GDriveBackupAndSyncSuccess', 'GDriveBackupAndSyncGetFileInfoSuccess']) {
        load(name.startsWith('GDrive') ? 'BackupSyncSave.js' : 'AddUser.js', name, ctx)(null, 2);
    }
});

test('a visible grid clears loading before focus callbacks, including under a modal', () => {
    const calls = [];
    const ctx = {Main_FirstRun: false, Main_values: {Main_Go: 6}, Main_aGame: 4, ScreenObj: {6: {emptyContent: true}},
        Screens_IsInUse: () => false, Screens_SetAutoRefresh() {}, Main_isScene1DocVisible: () => true,
        Main_HideLoadDialog: () => calls.push('hide'), Screens_addFocus: () => calls.push('focus'), Main_SaveValuesWithTimeout() {}};
    const finish = load('Screens.js', 'Screens_loadDataSuccessFinish', ctx);
    finish(6);
    assert.deepEqual(calls, ['hide', 'focus']);
    ctx.Main_values.Main_Go = 3;
    finish(6);
    assert.deepEqual(calls, ['hide', 'focus', 'focus']);
});

test('native end timer cancellation is scoped to the active dialog', () => {
    let cleared = 0;
    const ctx = {Play_EndSession: 9, Play_isEndDialogVisible: () => true, Play_EndTextClear() { cleared++; },
        OSInterface_UpdateActionRow() {}, STR_LIVE_FEED: 'Following'};
    const move = load('PlayEtc.js', 'Play_NativeEndMoved', ctx);
    move(3);
    assert.equal(cleared, 0);
    move(9);
    assert.equal(cleared, 1);
});

test('repeated creator thumbnails share one lookup without changing clip offsets or VOD language', () => {
    for (const type of [1, 2]) {
        const images = [], requests = [];
        const card = () => type === 1 ? {14: '18', 9: 'en'} : {2: '18', 9: 70, 14: '123'};
        const data = {'0_0': card(), '0_1': card()};
        const children = Object.keys(data).map(slot => ({id: 'card_' + slot,
            querySelector: () => ({appendChild(image) {images.push(image);}})}));
        const ctx = {Screens_AvatarBatches: {}, Screens_AvatarSequence: 0, Main_helix_api: 'helix/',
            ScreenObj: {1: {DataObj: data, screenType: type, Cells: [{children}], row_id: 0, ColumnsCount: 2,
                ids: ['', '', '', 'card_']}},
            document: {createElement: () => ({})},
            BaseXmlHttpGet(url, success, fail, key, seq) {
                requests.push(url);
                success(JSON.stringify({data: [{id: '18', profile_image_url: 'https://example.org/avatar'}]}), key, seq);
            }};
        for (const name of ['Screens_LoadAvatars', 'Screens_AvatarsReady', 'Screens_AvatarsFailed']) ctx[name] = load('Screens.js', name, ctx);
        ctx.Screens_LoadAvatars(1, 0);
        assert.deepEqual(requests, ['helix/users?id=18']);
        assert.deepEqual(images.map(image => image.src), ['https://example.org/avatar', 'https://example.org/avatar']);
        assert.deepEqual(data, {'0_0': card(), '0_1': card()});
    }
});

test('pairing UI receives only the TV instructions, and cancel returns exactly once', () => {
    let menu, close, back = 0;
    const ctx = {AddUser_Attempt: 3, AddUser_IsInUserScreen: () => true, Main_IsOn_OSInterface: true,
        STR_BR: '<br>', LINK_COLOR: 'white', STR_ADD_USER_TEXT: 'Visit %site then enter %code',
        STR_USER_ADD: 'Add user', STR_CANCEL: 'Cancel', AddUser_DeviceCodeTimeout: 5,
        Main_NativeOpen(m, done) { menu = m; close = done; return 1; },
        Main_HideLoadDialog() {}, AddUser_getCodeCheck() {}, AddUser_handleKeyBack() { back++; }};
    ctx.Main_NativeNotice = load('Main.js', 'Main_NativeNotice', ctx);
    load('AddUser.js', 'AddUser_getCodeSuccess', ctx)({status: 200, responseText: JSON.stringify({
        verification_uri: 'https://example.org', user_code: 'sample', device_code: 'internal-only'
    })}, 3);
    assert.equal(menu.secure, true);
    assert.equal(menu.rows[0].label, 'Visit https://example.org then enter sample');
    assert.ok(!JSON.stringify(menu).includes('internal-only'));
    close(-1);
    assert.equal(ctx.AddUser_Prompt, 0);
    assert.equal(back, 1);
});

test('Clips drops malformed game and clip nodes and still returns the good rows', () => {
    const format = load('ScreensObj.js', 'ScreensObj_FormatTopClipVod');
    const data = [null, {}, {node: {clips: {}}}, {node: {id: '4', name: 'Chess',
        clips: {edges: [null, {}, {node: {viewCount: 11}}, {node: {viewCount: 23}}]}}}];
    const clips = Array.from(format(data, 'clips'));
    assert.deepEqual(clips.map(item => item.viewCount), [23, 11]);
    assert.ok(clips.every(item => item.game_name === 'Chess'));
});

test('all History cards preserve watched positions and distinguish live streams from recordings', () => {
    const ctx = {ScreenObj: {}, Main_HistoryLive: 21, Main_HistoryVod: 22, Main_HistoryClip: 23,
        Main_Live: 1, Main_UserLive: 7, Main_Featured: 3, Main_Vod: 4, Main_Clip: 5, Main_UserVod: 9,
        Main_VideoSize: '', Main_randomImg: '', Main_history_Watched_Obj: {stream: 50},
        Main_GetViewsStrings: () => ' views', Main_LanguageBadge: () => '[EN]', Main_videoCreatedAtWithHM: () => 'Yesterday',
        Main_ReplaceLargeFont: String, twemoji: {parse: String}, Play_timeMs: ms => ms / 1000, Play_timeS: String,
        STR_PLAYING: 'Playing ', STR_WATCHED: 'Watched on ', STR_SPACE_HTML: ' ', STR_UNTIL: 'until ', STR_LIVE: 'Live'};
    for (const fn of ['Screens_BrowseLive', 'Screens_BrowseRecording', 'Screens_BrowseAvatar', 'Screens_WatchedCaption',
        'Screens_RecordingCaption', 'Screens_createCellLive', 'Screens_createCellVod', 'Screens_createCellClip'])
        ctx[fn] = load('Screens.js', fn, ctx);
    const ids = Array.from({length: 13}, (_, i) => 'field' + i + '_');
    for (const key of [21, 22, 23]) {
        ctx.ScreenObj[key] = {DataObj: {}, thumbclass: 'holder', img_404: 'fallback'};
        const clip = key === 23;
        const data = ['preview', clip ? 30 : 'Creator', 'Title', 'Game', clip ? 'Creator' : 42,
            'EN', 'creator', 'stream', false, '', 'Title', clip ? 'EN' : 30, 0, 42, 11];
        const make = [ctx.Screens_createCellLive, ctx.Screens_createCellVod, ctx.Screens_createCellClip][key - 21];
        const html = make('0_0', ids, data, key, 15000, key === 21 ? 'archive' : 15);
        assert.match(html, /browse_avatar/);
        assert.match(html, /browse_caption/);
        assert.match(html, /Creator/);
        assert.match(html, /Watched on Yesterday until <span[^>]*>15<\/span>/);
        if (key === 21) {
            assert.match(html, /id="field7_0_0">15/);
            const archived = make('0_1', ids, data, key, 15000, 'archive', true);
            assert.match(archived, />VOD</);
            assert.doesNotMatch(archived, /browse_live|browse_viewers/);
        } else {
            assert.match(html, /recording_duration" id="field8_0_0">30/);
            assert.match(html, /id="field7_0_0" class="vod_watched" style="width: 50%/);
            assert.doesNotMatch(html, /browse_live|browse_viewers/);
            if (!clip) assert.match(html, /id="field9_0_0">15/);
        }
    }
});

test('History and Blocked use centered actions and keep focus on real controls when empty', () => {
    for (const key of [21, 22, 23, 25]) {
        const screen = {isHistory: key !== 25, isBlocked: key === 25, ids: ['card', 'img', 'title', 'cell'],
            SwitchesIcons: ['movie', 'settings'], tableDoc: {appendChild() {}}, FirstRunEnd: true,
            posY: 0, posX: 0, DataObj: {'0_0': {empty: true}}, HasSwitches: true};
        const ctx = {ScreenObj: {[key]: screen}, Main_values: {Main_Go: key}, Screens_NativeOptions: null,
            Main_body: {classList: {toggle: (name, on) => {ctx.empty = on;}}},
            Main_AddClass: id => {ctx.focus = id;}, Main_RemoveClass() {},
            document: {createElement: () => ({appendChild() {}, setAttribute() {}})}};
        for (const fn of ['Screens_EmptyCollection', 'Screens_addFocus', 'Screens_addFocusFollow', 'Screens_removeFocusFollow',
            'Screens_KeyUpDown', 'Screens_KeyLeftRight', 'Screens_ThumbOptionStart']) ctx[fn] = load('Screens.js', fn, ctx);
        load('ScreensObj.js', 'ScreensObj_addSwitches', ctx)(['Videos', 'Settings'], key);
        assert.equal(screen.row.className, 'browse_actions');
        ctx.Screens_addFocus(true, key);
        assert.equal(ctx.empty, true);
        assert.equal(ctx.focus, 'card-1_0');
        ctx.Screens_KeyUpDown(1, key);
        assert.equal(screen.posY, -1);
        ctx.Screens_KeyLeftRight(1, 0, key);
        assert.equal(ctx.focus, 'card-1_1');
        ctx.Screens_ThumbOptionStart(key);
        screen.DataObj['0_0'] = ['real item'];
        assert.equal(ctx.Screens_EmptyCollection(screen), false);
    }
});
