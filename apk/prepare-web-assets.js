/* Added for STTV Expressive by Paowee on 2026-12-19. */
const childProcess = require('child_process');
const fs = require('fs');
const path = require('path');

const repositoryRoot = path.resolve(__dirname, '..');
const outputDirectory = path.join(__dirname, 'app', 'build', 'generated', 'sttvWebAssets');
const resourceDirectory = path.join(__dirname, 'app', 'build', 'generated', 'sttvAndroidResources', 'res');

function copyFile(source, destination) {
    const sourcePath = path.join(repositoryRoot, source);
    const destinationPath = path.join(outputDirectory, destination);

    if (!fs.existsSync(sourcePath)) throw new Error('Required web asset is missing: ' + source);

    fs.mkdirSync(path.dirname(destinationPath), {recursive: true});
    fs.copyFileSync(sourcePath, destinationPath);
}

function copyGeneratedResource(source, destination) {
    const sourcePath = path.join(repositoryRoot, source);
    const destinationPath = path.join(resourceDirectory, 'drawable-nodpi', destination);

    if (!fs.existsSync(sourcePath)) throw new Error('Required Android launcher image is missing: ' + source);

    fs.mkdirSync(path.dirname(destinationPath), {recursive: true});
    fs.copyFileSync(sourcePath, destinationPath);
}

function verifyHtmlAssets(relativePath) {
    const htmlPath = path.join(outputDirectory, relativePath);
    const html = fs.readFileSync(htmlPath, 'utf8');
    // Connection hints for Twitch are fine, but the UI must boot from the APK.
    if (/<(?:script\b|link\b(?=[^>]*\brel=["']stylesheet["']))[^>]*\b(?:src|href)=["'](?:https?:)?\/\//i.test(html)) {
        throw new Error('Remote startup script or stylesheet in ' + relativePath);
    }
    const references = html.matchAll(/\b(?:src|href)=["']([^"']+)["']/g);

    for (const reference of references) {
        const assetReference = reference[1].split(/[?#]/, 1)[0];
        if (!assetReference || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(assetReference)) continue;

        const resolvedPath = path.resolve(path.dirname(htmlPath), decodeURIComponent(assetReference));
        if (!resolvedPath.startsWith(outputDirectory + path.sep) || !fs.existsSync(resolvedPath)) {
            throw new Error('Broken local HTML asset reference in ' + relativePath + ': ' + assetReference);
        }
    }
}

function verifyCssFonts(file) {
    const cssPath = path.join(outputDirectory, 'githubio', 'css', file);
    const css = fs.readFileSync(cssPath, 'utf8');
    const references = css.matchAll(/url\(["']?([^"')]+)["']?\)/g);

    for (const reference of references) {
        const assetReference = reference[1].split(/[?#]/, 1)[0];
        if (!assetReference || /^(?:[a-z][a-z0-9+.-]*:|\/\/|data:)/i.test(assetReference)) continue;

        const resolvedPath = path.resolve(path.dirname(cssPath), decodeURIComponent(assetReference));
        if (!resolvedPath.startsWith(outputDirectory + path.sep) || !fs.existsSync(resolvedPath)) {
            throw new Error('Broken local CSS asset reference: ' + assetReference);
        }
    }
}

function getDirectorySize(directory) {
    let size = 0;

    for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
        const entryPath = path.join(directory, entry.name);
        size += entry.isDirectory() ? getDirectorySize(entryPath) : fs.statSync(entryPath).size;
    }

    return size;
}

fs.rmSync(outputDirectory, {recursive: true, force: true});
fs.rmSync(resourceDirectory, {recursive: true, force: true});

childProcess.execFileSync(
    process.execPath,
    [path.join(repositoryRoot, 'release', 'scripts', 'maker.js'), 'android-assets'],
    {cwd: repositoryRoot, stdio: 'inherit'}
);

copyFile('release/index.html', 'index.html');
copyFile('release/extrapageindex.html', 'extrapageindex.html');
copyFile('LICENSE', 'LICENSE');
for (const file of ['ATTRIBUTION.md', 'THIRD_PARTY_NOTICES.md']) copyFile(file, file);
for (const file of fs.readdirSync(path.join(repositoryRoot, 'app/flags'))) {
    if (/^[a-z]+\.svg$/.test(file)) copyFile('app/flags/' + file, 'flags/' + file);
}
copyFile('release/githubio/js/main.js', 'githubio/js/main.js');
copyFile('release/githubio/js/Extrapage.js', 'githubio/js/Extrapage.js');
copyFile('release/githubio/css/icons.min.css', 'githubio/css/icons.min.css');
copyFile('app/styles/sttv-m3e.css', 'githubio/css/sttv-m3e.css');

for (const asset of ['GoogleSansFlex-Text.ttf', 'GoogleSansFlex-Rounded.woff2', 'GoogleSansFlex-OFL.txt']) {
    copyFile('app/styles/fonts/' + asset, 'githubio/css/fonts/' + asset);
}

// Package the local WOFF2 faces and their WOFF fallbacks, without unused export formats.
for (const font of ['Roboto-Regular', 'Roboto-Bold', 'icons']) {
    for (const extension of ['woff2', 'woff']) {
        const asset = 'githubio/css/fonts/' + font + '.' + extension;
        copyFile('release/' + asset, asset);
    }
}

for (const image of ['404_game.png', '404_logo.png', '404_video.png', 'favicon.png']) {
    copyFile('release/githubio/images/' + image, 'githubio/images/' + image);
}

copyFile('apk/app/src/main/res/mipmap-nodpi/ic_splash.png', 'githubio/images/ic_splash.png');
copyGeneratedResource('release/githubio/images/refresh.png', 'sttv_launcher_refresh.png');
copyGeneratedResource('release/githubio/images/add_user.png', 'sttv_launcher_add_user.png');

// Exercise the generated API wrapper and startup entry point before the DOM is ready.
let startupRegistered = false;
require('node:vm').runInNewContext(fs.readFileSync(path.join(outputDirectory, 'githubio/js/main.js'), 'utf8'), {
    Image: function () {},
    window: {addEventListener() {}},
    navigator: {},
    document: {
        readyState: 'loading',
        addEventListener(event, callback) {
            if (event === 'DOMContentLoaded' && typeof callback === 'function') startupRegistered = true;
        }
    }
}, {filename: 'main.js', timeout: 5000});
if (!startupRegistered) throw new Error('Bundled WebView did not register startup');

verifyHtmlAssets('index.html');
verifyHtmlAssets('extrapageindex.html');
verifyCssFonts('icons.min.css');
verifyCssFonts('sttv-m3e.css');

const telemetryScriptPattern = /firebase-app\.js|firebase-analytics\.js|googletagmanager\.com\/gtag/i;
for (const htmlFile of ['index.html', 'extrapageindex.html']) {
    if (telemetryScriptPattern.test(fs.readFileSync(path.join(outputDirectory, htmlFile), 'utf8'))) {
        throw new Error('Telemetry script found in generated ' + htmlFile);
    }
}

console.log('Prepared local WebView assets: ' + getDirectorySize(outputDirectory) + ' bytes');
console.log('Prepared Android TV launcher resources: ' + getDirectorySize(resourceDirectory) + ' bytes');