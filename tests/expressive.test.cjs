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
