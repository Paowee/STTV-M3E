// STTV Expressive player feed regressions. Run with node --test tests/*.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function playerFeed(signedIn = true, vodAccess = true, game = 'Chess') {
    const html = fs.readFileSync(path.join(__dirname, '../app/index.html'), 'utf8');
    const ctx = vm.createContext({
        Main_getElementById(id) {
            assert.ok(html.includes('id="' + id + '"'), 'Missing element ' + id);
            return {id};
        },
        Settings_AppLang: 'en', Settings_value: {enable_mature: {defaultValue: 0}},
        Main_ContentLang: '', Main_base_string_header: '', Sidepannel_SetLastRefreshUpDiv() {},
        AddUser_UserIsSet: () => signedIn, AddUser_UsernameArray: signedIn ? [{access_token: vodAccess}] : [],
        Main_AddClass() {}, Main_RemoveClass() {}, Main_innerHTML() {}, Settings_Obj_default: () => 0,
        STR_NOKUSER_WARNING: 'Sign in', STR_GAMES: 'Games', Play_data: {data: {3: game}},
        GDriveBackup() {}, Play_showWarningMiddleDialog() {}, Play_HideWarningMidleDialog() {}
    });
    for (const file of ['UserLiveFeedobj', 'UserLiveFeed']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '../app/specific', file + '.js'), 'utf8'), ctx, {filename: file});
    }
    ctx.UserLiveFeed_Prepare();
    ctx.UserLiveFeed_ResetFeedId = () => {};
    for (const pos of [0, ...ctx.UserLiveFeedobj_Tabs]) {
        const feed = ctx.UserLiveFeed_obj[pos];
        assert.equal(typeof feed.show, 'function');
        assert.equal(typeof feed.hide, 'function');
        feed.show = feed.hide = () => {};
    }
    return ctx;
}

test('player tabs skip retired slots in both directions and preserve VOD positions', () => {
    for (const [signedIn, access, game, route] of [
        [true, true, 'Chess', [1, 2, 3, 4, 5, 6, 9, 10]],
        [true, false, '', [1, 2, 4, 5, 6, 10]],
        [false, false, 'Chess', [1, 2, 3, 4]],
        [false, false, '', [1, 2, 4]]
    ]) {
        const ctx = playerFeed(signedIn, access, game);
        for (const direction of [1, -1]) {
            ctx.UserLiveFeed_FeedPosX = route[0];
            for (let i = 1; i <= route.length; i++) {
                ctx.UserLiveFeed_KeyUpDown(direction);
                assert.equal(ctx.UserLiveFeed_FeedPosX, route[(route.length + i * direction) % route.length]);
            }
        }
    }
});

test('Games still opens a category, remembers it between tabs and returns on Back', () => {
    const ctx = playerFeed();
    const item = ['Chess', 'details', '42'];
    assert.equal(ctx.UserLiveFeed_obj[0].cell(item), item);
    ctx.UserLiveFeed_FeedPosX = 1;
    ctx.UserLiveFeed_FeedPosY[1] = 0;
    ctx.UserLiveFeed_DataObj[1][0] = item;
    ctx.UserLiveFeed_ObjNotNull = () => true;
    ctx.UserLiveFeed_KeyEnter(1);
    assert.equal(ctx.UserLiveFeed_FeedPosX, 0);
    assert.equal(ctx.UserLiveFeedobj_CurrentAGameIdEnter, '42');
    ctx.UserLiveFeed_KeyUpDown(1);
    assert.equal(ctx.UserLiveFeed_FeedPosX, 2);
    ctx.UserLiveFeed_KeyUpDown(-1);
    assert.equal(ctx.UserLiveFeed_FeedPosX, 0);
    ctx.UserLiveFeed_KeyEnter(0);
    assert.equal(ctx.UserLiveFeed_FeedPosX, 1);
});

test('footer highlight follows the compact tab order with no gaps', () => {
    const ctx = playerFeed();
    let focus;
    ctx.Main_AddClass = id => {focus = id;};
    const tabs = Array.from(ctx.UserLiveFeedobj_Tabs);
    assert.deepEqual(tabs, [1, 2, 3, 4, 5, 6, 9, 10]);
    tabs.forEach((pos, index) => {
        ctx.UserLiveFeedobj_SetBottomText(pos);
        assert.equal(focus, 'feed_end_' + index);
        assert.ok(ctx.Main_getElementById(focus));
    });
});
