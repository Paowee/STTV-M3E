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
