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
