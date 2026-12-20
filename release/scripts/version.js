/* Modified for STTV Expressive by Paowee on 2026-12-17. */
fs = require('fs');

function mWriteFile(path, text, LogMsg) {
    fs.writeFileSync(path, text, function (err) {
        if (err) return console.log(err);
        else if (LogMsg) console.log(LogMsg);
    });
}

//Generate release version metadata and the current changelog
mWriteFile('./release/githubio/version/version.json', JSON.stringify(version), 'Save version.json OK');

//Update the temp Changelog_Up.md, content used to update the main Changelog.md
var changelog = version.changelog,
    len = changelog[0].changes.length,
    i = 0,
    newLine = '\n',
    text = changelog[0].title;

text += newLine + '==============' + newLine + newLine;

for (i; i < len; i++) {
    text += '* ' + changelog[0].changes[i] + newLine;
}

mWriteFile('./apk/Changelog_Up.md', text + newLine);
