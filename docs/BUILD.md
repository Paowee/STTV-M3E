# Windows build

## Requirements

- Windows 10/11 with PowerShell 5.1 or later.
- JDK 17, Git, and Node.js 18 or later on `PATH`.
- Android SDK command-line tools, platform `android-35`, and Build Tools `35.0.0`. Android Studio is not required.
- An internet connection for npm packages, the pinned modified Media3 source, and Gradle dependencies.

The build script uses `ANDROID_SDK_ROOT`, then `ANDROID_HOME`, then `%LOCALAPPDATA%\Android\Sdk`. Set `JAVA_HOME` to the JDK 17 directory if it is not discoverable from `PATH`.

Install the SDK components from PowerShell (accept the SDK licenses when prompted):

```powershell
& "$env:ANDROID_SDK_ROOT\cmdline-tools\latest\bin\sdkmanager.bat" '--install' 'platforms;android-35' 'build-tools;35.0.0' 'platform-tools'
```

If `ANDROID_SDK_ROOT` is not set, replace its path with `$env:LOCALAPPDATA\Android\Sdk`.

## Build an installable debug APK

From the repository root:

```powershell
.\apk\build.ps1
```

The script runs `npm ci`, prepares the pinned Media3 checkout, and invokes the Gradle wrapper. The Gradle `preBuild` task runs the existing production JavaScript/CSS generator and packages only referenced runtime resources. It verifies the debug signature, application ID, display name, and output APK.

Output:

```text
apk/app/build/outputs/sttv-m3e/STTV-M3E.apk
```

The debug APK is installable and uses Android's debug signing identity. Build caches, generated web assets, the Media3 checkout, and APKs are ignored by Git. The root `package-lock.json` is tracked so `npm ci` resolves the same web build dependencies on a clean checkout.

Equivalent manual commands:

```powershell
npm.cmd 'ci'
node 'apk/prepare-media.js'
& '.\apk\gradlew.bat' '-p' '.\apk' ':app:copySttvExpressiveApk' '--no-daemon'
```

The asset task can also be run explicitly with `npm.cmd run 'prepare:android-assets'` after `npm ci`.

## Media3 source

The app retains the upstream modified Media3 implementation. Its revision is pinned in `apk/media.commit`; `apk/prepare-media.js` clones `https://github.com/fgl27/media` into the ignored `apk/.build/` directory and checks out that exact commit. No changes are pushed to that repository.

To use an existing local checkout instead, set `STTV_MEDIA_ROOT` to a checkout of the exact pinned revision and ensure it contains `core_settings.gradle`. Do not point the build at a dirty working tree.

## Persistent release signing

The checked-in workflow and Windows script produce a debug-signed APK; no personal signing key is stored in this repository. For a release build, keep a keystore outside the repository and set all four environment variables before running `assembleRelease`:

- `STTV_RELEASE_KEYSTORE`: absolute path to the persistent keystore.
- `STTV_RELEASE_STORE_PASSWORD`: keystore password.
- `STTV_RELEASE_KEY_ALIAS`: signing key alias.
- `STTV_RELEASE_KEY_PASSWORD`: key password.

The Gradle configuration enables release signing only when all four values are present and fails if a partial configuration is supplied. Protect the keystore and passwords, back them up securely, and preserve the same signing identity for all future releases. Never commit the keystore or credentials. The debug build runs without release credentials.

## GitHub Actions builds

Every branch push runs [Build STTV Expressive APK](https://github.com/Paowee/STTV-M3E/actions/workflows/build-apk.yml). You can also select **Run workflow** on that page. Tag pushes do not start a build.

The workflow runs the regression tests, builds a debug APK, and verifies its signature, package name, label, and bundled assets. Open a successful run and download **STTV-M3E** under **Artifacts** within seven days. Extract the ZIP to get `STTV-M3E.apk`.

Use [GitHub Releases](https://github.com/Paowee/STTV-M3E/releases/latest) for updates to release-signed installations. Only pushes to `main` can publish. After the debug build passes, a separate job signs the release APK using the `release` environment, restricted to `main`. It verifies the signing certificate and package identity before publishing the latest stable release. A newer push supersedes an older build that has yet to publish.

The version code is 384 plus the workflow run number. Manual runs and other branches can leave gaps. For a matching local build, pass `-PsttvVersionCode=386` to Gradle, replacing 386 with the desired version code. Keep the workflow run counter intact when renaming or replacing the workflow.
