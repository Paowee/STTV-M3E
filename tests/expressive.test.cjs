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
        Sidepannel_Hidecenefeed() {}, Main_AddClassWithEle() {},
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
        Play_LoadLogo: noop, Sidepannel_UpdateSince: noop, Sidepannel_updateThumbInfo: noop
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

test('default home follows Twitch authorization', () => {
    for (const signedIn of [true, false]) {
        const home = load('Screens.js', 'Screens_DefaultHome', {AddUser_UserHasToken: () => signedIn, Main_ForYou: 27, Main_Live: 1});
        assert.equal(home(), signedIn ? 27 : 1);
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

test('ordinary launches choose the account home while explicit screen choices still win', () => {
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
        assert.equal(opened, authorized ? 27 : 1);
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

test('Following tab refresh hint includes inline left arrow icon', () => {
    const target = {};
    const setRefresh = load('Sidepannel.js', 'Sidepannel_SetLastRefreshUpDiv', {
        Sidepannel_LastRefreshDiv: target,
        Sidepannel_PosCounter: {setAttribute(key, value) { target[key] = value; }},
        Main_innerHTMLWithEle: (el, html) => { el.innerHTML = html; },
        STR_SIDE_PANEL_REFRESH_HINT: 'Press %x to refresh the feed',
        STR_SPACE_HTML: ' ',
        STR_LAST_REFRESH: 'Last refreshed: ',
        Play_timeDay: () => '7m'
    });
    setRefresh(420000);
    assert.equal(target.innerHTML, 'Press <span class="side_panel_icons"><i class="icon icon-arrow-left"></i></span> to refresh the feed');
    assert.equal(target['data-refresh'], 'Last refreshed: 7m');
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

test('For You and User Menu drawer tabs warn instead of opening while logged out', () => {
    let hidden = 0, opened = null, warned = null;
    let hasToken = false;
    const ctx = {
        Main_values: {Sidepannel_IsUser: false},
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
    ctx.Sidepannel_Sidepannel_Pos = 3;
    keyEnter();
    assert.equal(hidden, 0);
    assert.equal(opened, null);
    assert.equal(warned, 'To access recommended streams, you need to be logged in.');
    hasToken = true;
    keyEnter();
    assert.equal(hidden, 1);
    assert.equal(opened, 27);
});
