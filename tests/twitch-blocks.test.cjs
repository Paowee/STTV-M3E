/* Added for STTV Expressive by Paowee on 2026-12-20. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function setup() {
    const code = file => fs.readFileSync(path.join(__dirname, '../app/specific/', file + '.js'), 'utf8');
    const requests = [], notices = [], cache = new Map();
    const ctx = vm.createContext({
        AddUser_UsernameArray: [{id: '11', access_token: 'one'}],
        Main_values: {Main_Go: 1}, Main_Blocked: 25, document: {hidden: false},
        Main_helix_api: 'https://api.twitch.tv/helix/', AddCode_backup_client_id: 'client',
        clientIdHeader: 'Client-ID', Bearer_Header: 'Authorization', Bearer: 'Bearer ',
        Main_getItemJson: (key, fallback) => cache.has(key) ? JSON.parse(cache.get(key)) : fallback,
        Main_setItem: (key, value) => cache.set(key, value), localStorage: {getItem: key => cache.get(key)},
        Main_setTimeout() {}, Main_clearTimeout() {}, OSInterface_UpdateBlockedChannels() {},
        noop_fun() {}, Main_showWarningDialog: msg => notices.push(msg),
        FullxmlHttpGet(url, headers, callback, fail, serial, check, method) {
            requests.push({url, headers, method, reply: (status, body) => callback({status, responseText: JSON.stringify(body)}, serial)});
        },
        STR_TWITCH_BLOCK: 'block', STR_TWITCH_UNBLOCK: 'unblock', STR_TWITCH_BLOCKED: 'blocked',
        STR_TWITCH_UNBLOCKED: 'unblocked', STR_TWITCH_BLOCK_RETRY: 'retry', STR_TWITCH_BLOCK_ERROR: 'failed',
        STR_TWITCH_BLOCK_AUTH: 'reauth', STR_BLOCK_CHANNEL: 'local', STR_UNBLOCK_CHANNEL: 'local unblock',
        IMG_404_LOGO: 'placeholder', ScreenObj: {1: {DataObj: {'0_0': []}, posY: 0, posX: 0}},
        Screens_assign: Object.assign, Screens_BlockCheckDeleteChannel: () => notices.push('removed'),
        Screens_RemoveLocalBlock() {}
    });
    const source = code('AddCode');
    vm.runInContext(source.slice(source.indexOf('var TwitchBlocks_session')), ctx);
    ctx.TwitchBlocks_Start();
    ctx.TwitchBlocks_Refresh();
    return {ctx, requests, notices, cache};
}

function page(ids, cursor) {
    return {data: ids.map(user_id => ({user_id, user_login: 'user' + user_id})), pagination: cursor ? {cursor} : {}};
}

test('import is atomic, paginated, cached by account and never uploads local blocks', () => {
    const {ctx, requests, cache} = setup();
    assert.match(requests[0].url, /users\/blocks\?broadcaster_id=11&first=100$/);
    requests.shift().reply(200, page(['22'], 'abc+/'));
    assert.equal(ctx.TwitchBlocks_Has('22'), false);
    assert.match(requests[0].url, /after=abc%2B%2F/);
    requests.shift().reply(200, page(['33']));
    assert.ok(ctx.TwitchBlocks_Has('33'));
    assert.equal(Object.keys(JSON.parse(cache.get('twitchBlocks_11'))).length, 2);
    ctx.TwitchBlocks_Refresh();
    requests.shift().reply(200, page([], 'next'));
    requests.shift().reply(503);
    assert.ok(ctx.TwitchBlocks_Has('22'));
    ctx.TwitchBlocks_Refresh();
    requests.shift().reply(200, page(['33']));
    assert.equal(ctx.TwitchBlocks_Has('22'), false);
    assert.deepEqual(Object.keys(ctx.TwitchBlocks_Combined({'22': {}})), ['22', '33']);
    assert.equal(ctx.TwitchBlocks_Label('22', true), 'local unblock');
    assert.equal(ctx.TwitchBlocks_Apply(1, '22', 'example', true), false);
    assert.equal(requests.length, 0);
});

test('only a confirmed Twitch write changes the cache, stale reads and moved focus are safe', () => {
    const {ctx, requests, notices} = setup();
    requests.shift().reply(200, page([]));
    ctx.TwitchBlocks_Refresh();
    const stale = requests.shift();
    assert.equal(ctx.TwitchBlocks_Label('44', false), 'block');
    ctx.TwitchBlocks_Apply(1, '44', 'example', false);
    assert.equal(requests[0].method, 'PUT');
    assert.match(requests[0].url, /target_user_id=44$/);
    assert.equal(ctx.TwitchBlocks_Has('44'), false);
    ctx.ScreenObj[1].posX++;
    requests.shift().reply(204);
    stale.reply(200, page([]));
    assert.ok(ctx.TwitchBlocks_Has('44'));
    assert.deepEqual(notices, ['blocked']);
    assert.equal(ctx.TwitchBlocks_Label('44', false), 'unblock');
    ctx.TwitchBlocks_Apply(1, '44', 'example', false);
    assert.equal(requests[0].method, 'DELETE');
    requests.shift().reply(429);
    assert.ok(ctx.TwitchBlocks_Has('44'));
    ctx.TwitchBlocks_Label('44', false);
    ctx.TwitchBlocks_Apply(1, '44', 'example', false);
    requests.shift().reply(204);
    assert.equal(ctx.TwitchBlocks_Has('44'), false);
});

test('account switches discard old callbacks and missing permission keeps local blocking', () => {
    const {ctx, requests, notices} = setup();
    ctx.AddUser_UsernameArray[0] = {id: '55', access_token: 'two'};
    ctx.TwitchBlocks_Start();
    ctx.TwitchBlocks_Refresh();
    requests.shift().reply(200, page(['44']));
    assert.equal(ctx.TwitchBlocks_Has('44'), false);
    assert.equal(requests[0].headers[1][1], 'Bearer two');
    requests.shift().reply(401);
    assert.equal(ctx.TwitchBlocks_Label('44', false), 'local');
    assert.equal(ctx.TwitchBlocks_Apply(1, '44', 'example', false), false);
    assert.deepEqual(notices, ['reauth']);
    assert.equal(requests.length, 0);
});

test('blocked pictures update by ID, survive a concurrent refresh and stay cached', () => {
    const {ctx, requests, cache} = setup();
    const ids = Array.from({length: 101}, (_, i) => String(100 + i));
    requests.shift().reply(200, page(ids));
    const session = ctx.TwitchBlocks_Current();
    const img = {}, url = 'https://static-cdn.jtvnw.net/user.png';
    ctx.Main_values.Main_Go = 25;
    ctx.ScreenObj[25] = {
        isGame: false, ids: ['', '25_img_'], DataObj: {'0_0': session.channels['101'].data},
        Cells: [{querySelector: selector => selector === 'img[id="25_img_0_0"]' && img}]
    };
    ctx.TwitchBlocks_LoadPictures(session);
    ctx.TwitchBlocks_LoadPictures(session);
    assert.equal(requests.length, 1);
    const first = requests.shift();
    assert.equal(new URL(first.url).searchParams.getAll('id').length, 100);
    ctx.TwitchBlocks_Refresh();
    first.reply(200, {data: [{id: '101', profile_image_url: url}, {id: '102', profile_image_url: ''}]});
    assert.equal(img.src, url);
    requests.shift().reply(200, page(['101', '200']));
    assert.match(requests[0].url, /users\?id=200$/);
    requests.shift().reply(200, {data: [{id: '200', profile_image_url: url}]});
    assert.equal(JSON.parse(cache.get('twitchBlocks_11'))['101'].data[2], url);
    ctx.TwitchBlocks_LoadPictures(session);
    assert.equal(requests.length, 0);
});

test('failed or stale picture lookups keep placeholders and never cross accounts', () => {
    const {ctx, requests} = setup();
    requests.shift().reply(200, page(['66']));
    const session = ctx.TwitchBlocks_Current();
    ctx.TwitchBlocks_LoadPictures(session);
    requests.shift().reply(503);
    ctx.TwitchBlocks_LoadPictures(session);
    ctx.AddUser_UsernameArray[0] = {id: '77', access_token: 'other'};
    ctx.TwitchBlocks_Start();
    requests.shift().reply(200, {data: [{id: '66', profile_image_url: 'https://example.com/pic.png'}]});
    assert.equal(session.channels['66'].data[2], 'placeholder');
    assert.equal(ctx.TwitchBlocks_Has('66'), false);
});
