/* Added for STTV Expressive by Paowee on 2026-12-17. */
const childProcess = require('child_process');
const fs = require('fs');
const path = require('path');

const commit = fs.readFileSync(path.join(__dirname, 'media.commit'), 'utf8').trim();
if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error('apk/media.commit must contain a full Git commit SHA.');

const mediaDirectory = path.join(__dirname, '.build', 'media-' + commit);

function runGit(args) {
    childProcess.execFileSync('git', args, {stdio: 'inherit'});
}

if (!fs.existsSync(mediaDirectory)) {
    fs.mkdirSync(path.dirname(mediaDirectory), {recursive: true});
    runGit(['clone', '--filter=blob:none', '--no-checkout', 'https://github.com/fgl27/media.git', mediaDirectory]);
}

runGit(['-C', mediaDirectory, 'fetch', '--depth=1', 'origin', commit]);
runGit(['-C', mediaDirectory, 'config', 'core.longpaths', 'true']);
runGit(['-C', mediaDirectory, 'checkout', '--detach', commit]);

if (!fs.existsSync(path.join(mediaDirectory, 'core_settings.gradle'))) {
    throw new Error('The pinned Media3 checkout is missing core_settings.gradle.');
}

console.log('Prepared modified Media3 checkout at ' + mediaDirectory);