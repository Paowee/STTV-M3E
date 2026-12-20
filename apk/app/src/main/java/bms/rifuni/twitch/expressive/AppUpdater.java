/* Added for STTV Expressive by Paowee on 2026-12-20. */
package bms.rifuni.twitch.expressive;

import android.app.Dialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.Window;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.IOException;
import java.util.Arrays;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/** All UI state belongs to the main thread. Only explicit remote input opens the installer. */
final class AppUpdater {
    private static final long DAY = TimeUnit.DAYS.toMillis(1);
    private static final String CHECK = "check", DOWNLOAD = "download", LAST = "last", CACHE = "release";
    private final PlayerActivity activity;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final SharedPreferences prefs;
    private final File apk;
    private final Runnable scheduled = this::daily;
    private Dialog dialog;
    private TextView status, action, check, autoCheck, autoDownload;
    private UpdateProgressView progress;
    private LinearLayout progressRow;
    private TextView percentage;
    private int downloadPercent = -1;
    private boolean visible, busy, ready, destroyed;
    private String message = "";
    private UpdateRelease available;

    AppUpdater(PlayerActivity activity) {
        this.activity = activity;
        prefs = activity.getSharedPreferences("sttv_updates", 0);
        apk = new File(activity.getCacheDir(), "updates/STTV-M3E.apk");
        String cached = prefs.getString(CACHE, null);
        if (cached != null) {
            try {
                UpdateRelease release = new UpdateRelease(cached);
                if (release.code > BuildConfig.VERSION_CODE) {
                    available = release;
                    ready = apk.length() == release.size;
                } else {
                    prefs.edit().remove(CACHE).apply();
                    apk.delete();
                }
            } catch (Exception invalid) {
                prefs.edit().remove(CACHE).remove(LAST).apply();
            }
        }
    }

    void resume() {
        visible = true;
        schedule(25000);
        render();
    }

    void stop() {
        visible = false;
        main.removeCallbacks(scheduled);
    }

    void close() {
        stop();
        destroyed = true;
        worker.shutdownNow();
        if (dialog != null) dialog.dismiss();
    }

    private void schedule(long delay) {
        main.removeCallbacks(scheduled);
        if (visible && prefs.getBoolean(CHECK, true)) main.postDelayed(scheduled, delay);
    }

    private void daily() {
        long elapsed = System.currentTimeMillis() - prefs.getLong(LAST, 0);
        if (elapsed >= 0 && elapsed < DAY) schedule(DAY - elapsed);
        else if (busy) schedule(60000);
        else checkLatest(true);
    }

    private void checkLatest(boolean automatic) {
        if (busy) return;
        busy = true;
        message = "Checking GitHub for updates…";
        render();
        worker.execute(() -> {
            try {
                String json = UpdateRelease.latest();
                UpdateRelease release = new UpdateRelease(json);
                main.post(() -> {
                    if (destroyed) return;
                    busy = false;
                    boolean newer = release.code > BuildConfig.VERSION_CODE;
                    SharedPreferences.Editor edit = prefs.edit().putLong(LAST, System.currentTimeMillis());
                    if (available == null || !available.digest.equals(release.digest)) {
                        ready = false;
                        apk.delete();
                    }
                    available = newer ? release : null;
                    if (newer) edit.putString(CACHE, json);
                    else edit.remove(CACHE);
                    edit.apply();
                    schedule(DAY);
                    message = newer ? "" : "You’re up to date.";
                    if (newer && !ready && prefs.getBoolean(DOWNLOAD, false)) download(automatic);
                    else {
                        render();
                        if (newer && automatic) notifyAvailable();
                    }
                });
            } catch (Exception error) {
                main.post(() -> {
                    if (destroyed) return;
                    busy = false;
                    message = "Couldn’t check GitHub. Try again later.";
                    schedule(TimeUnit.HOURS.toMillis(1));
                    render();
                });
            }
        });
    }

    private void notifyAvailable() {
        if (visible && dialog == null && activity.canShowUpdateNotice()) {
            Toast.makeText(activity, "STTV Expressive " + available.tag + " available in Settings → App updates", Toast.LENGTH_LONG).show();
        }
    }

    private void download(boolean automatic) {
        if (busy || available == null) return;
        UpdateRelease release = available;
        busy = true;
        ready = false;
        downloadPercent = 0;
        message = "Downloading…";
        render();
        worker.execute(() -> {
            File partial = new File(apk.getParentFile(), "pending.apk");
            try {
                if (!partial.getParentFile().isDirectory() && !partial.getParentFile().mkdirs()) throw new IOException();
                release.download(partial, percent -> main.post(() -> {
                    if (destroyed) return;
                    downloadPercent = percent;
                    if (percent == 100) message = "Verifying update…";
                    if (dialog == null) return;
                    if (percent == 100) status.setText(message);
                    updateProgress();
                }));
                verify(partial, release);
                if (!partial.renameTo(apk)) throw new IOException();
                main.post(() -> {
                    if (destroyed) return;
                    busy = false;
                    ready = true;
                    message = "";
                    render();
                    if (automatic) notifyAvailable();
                });
            } catch (Exception failure) {
                partial.delete();
                failed("Download or verification failed. Try again.");
            }
        });
    }

    private void failed(String reason) {
        main.post(() -> {
            if (destroyed) return;
            busy = false;
            ready = false;
            message = reason;
            render();
        });
    }

    @SuppressWarnings("deprecation")
    private static Signature[] signers(PackageInfo info) {
        return Build.VERSION.SDK_INT >= 28 ? info.signingInfo.getApkContentsSigners() : info.signatures;
    }

    @SuppressWarnings("deprecation")
    private void verify(File file, UpdateRelease release) throws Exception {
        if (!release.matches(file)) throw new IOException("Checksum mismatch");
        PackageManager pm = activity.getPackageManager();
        int flags = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
        PackageInfo installed = pm.getPackageInfo(activity.getPackageName(), flags);
        PackageInfo update = pm.getPackageArchiveInfo(file.getAbsolutePath(), flags);
        if (update == null || !installed.packageName.equals(update.packageName)
                || update.versionCode != release.code || update.versionCode <= installed.versionCode
                || !release.tag.equals("v" + update.versionName) || signers(installed).length == 0
                || !Arrays.equals(signers(installed), signers(update))) throw new IOException("Invalid APK identity");
    }

    private boolean needsPermission() {
        return Build.VERSION.SDK_INT >= 26 && !activity.getPackageManager().canRequestPackageInstalls();
    }

    private void install() {
        if (busy || !ready || available == null) return;
        if (needsPermission()) {
            try {
                activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + activity.getPackageName())));
            } catch (RuntimeException unavailable) {
                message = "Allow STTV Expressive under Install unknown apps in Android TV settings.";
                render();
            }
            return;
        }
        UpdateRelease release = available;
        Dialog source = dialog;
        busy = true;
        message = "Verifying update…";
        render();
        worker.execute(() -> {
            try {
                verify(apk, release);
            } catch (Exception invalid) {
                apk.delete();
                failed("The update could not be verified. Download it again.");
                return;
            }
            main.post(() -> {
                if (destroyed) return;
                busy = false;
                message = "";
                render();
                if (!visible || source != dialog || !source.isShowing()) return;
                try {
                    Uri uri = FileProvider.getUriForFile(activity, activity.getPackageName() + ".updates", apk);
                    activity.startActivity(new Intent(Intent.ACTION_VIEW)
                        .setDataAndType(uri, "application/vnd.android.package-archive")
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
                } catch (RuntimeException unavailable) {
                    message = "Android TV couldn’t open the package installer.";
                    render();
                }
            });
        });
    }

    void show() {
        if (destroyed || !visible || dialog != null) return;
        dialog = new Dialog(activity);
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);
        ScrollView scroll = new ScrollView(activity);
        LinearLayout panel = new LinearLayout(activity);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(24), dp(16), dp(24), dp(16));
        scroll.addView(panel);
        text(panel, "App updates", 23).setTypeface(Tools.notificationFont(activity), Typeface.BOLD);
        text(panel, "STTV Expressive " + BuildConfig.VERSION_NAME + "  ·  GitHub stable releases", 15).setTextColor(0xffc9c1d7);
        status = text(panel, "", 16);
        status.setPadding(0, dp(10), 0, dp(8));
        progressRow = new LinearLayout(activity);
        progressRow.setGravity(Gravity.CENTER_VERTICAL);
        panel.addView(progressRow, -1, -2);
        progress = new UpdateProgressView(activity);
        progressRow.addView(progress, new LinearLayout.LayoutParams(0, dp(24), 1f));
        percentage = text(progressRow, "", 15);
        percentage.setLayoutParams(new LinearLayout.LayoutParams(-2, -2));
        percentage.setMinWidth(dp(56));
        percentage.setGravity(Gravity.END);
        percentage.setTextColor(0xffd4baff);
        action = button(panel, "", v -> { if (ready) install(); else download(false); });
        check = button(panel, "Check for updates now", v -> checkLatest(false));
        autoCheck = button(panel, "", v -> {
            boolean enabled = !prefs.getBoolean(CHECK, true);
            prefs.edit().putBoolean(CHECK, enabled).apply();
            schedule(1000);
            render();
        });
        autoDownload = button(panel, "", v -> {
            prefs.edit().putBoolean(DOWNLOAD, !prefs.getBoolean(DOWNLOAD, false)).apply();
            render();
        });
        button(panel, "Close", v -> dialog.dismiss());
        dialog.setContentView(scroll);
        dialog.getWindow().setBackgroundDrawable(shape(0xff252130, 24));
        dialog.setOnDismissListener(d -> dialog = null);
        render();
        dialog.show();
        dialog.getWindow().setLayout(Math.min(dp(500), (int) (activity.getResources().getDisplayMetrics().widthPixels * .82)), -2);
        (available != null ? action : check).requestFocus();
    }

    private void updateProgress() {
        progress.setProgress(downloadPercent);
        percentage.setVisibility(downloadPercent < 0 ? View.GONE : View.VISIBLE);
        if (downloadPercent >= 0) percentage.setText(downloadPercent + "%");
    }

    private void render() {
        if (!busy) downloadPercent = -1;
        if (dialog == null) return;
        String summary = message;
        if (available != null && !busy) {
            summary = String.format(Locale.ROOT, "%s  ·  %.2f MiB%s", available.tag, available.size / 1048576.0, ready ? "  ·  Ready" : "");
            if (!message.isEmpty()) summary += "\n" + message;
            else if (!available.notes.isEmpty()) summary += "\n" + available.notes;
        }
        status.setText(summary);
        status.setVisibility(summary.isEmpty() ? View.GONE : View.VISIBLE);
        progressRow.setVisibility(busy ? View.VISIBLE : View.GONE);
        if (busy) updateProgress();
        action.setVisibility(available == null ? View.GONE : View.VISIBLE);
        action.setText(!ready ? "Download update" : needsPermission() ? "Allow installs in Android settings" : "Install update");
        action.setAlpha(busy ? .5f : 1f);
        check.setAlpha(busy ? .5f : 1f);
        autoCheck.setText("Check daily while the app is open     " + (prefs.getBoolean(CHECK, true) ? "On" : "Off"));
        autoDownload.setText("Automatically download updates     " + (prefs.getBoolean(DOWNLOAD, false) ? "On" : "Off"));
    }

    private int dp(int n) {
        return Math.round(n * activity.getResources().getDisplayMetrics().density);
    }

    private GradientDrawable shape(int color, int radius) {
        GradientDrawable drawable = new GradientDrawable();
        drawable.setColor(color);
        drawable.setCornerRadius(dp(radius));
        return drawable;
    }

    private TextView text(LinearLayout panel, String label, int size) {
        TextView view = new TextView(activity);
        view.setTypeface(Tools.notificationFont(activity));
        view.setTextSize(size);
        view.setTextColor(0xfff8f3ff);
        view.setText(label);
        panel.addView(view, -1, -2);
        return view;
    }

    private TextView button(LinearLayout panel, String label, View.OnClickListener listener) {
        TextView view = text(panel, label, 16);
        ((LinearLayout.LayoutParams) view.getLayoutParams()).topMargin = dp(6);
        view.setMinHeight(dp(42));
        view.setGravity(Gravity.CENTER);
        view.setPadding(dp(8), dp(4), dp(8), dp(4));
        view.setFocusable(true);
        view.setBackground(shape(0xff342e42, 24));
        view.setOnFocusChangeListener((v, focused) -> {
            view.setTextColor(focused ? 0xff291247 : Color.WHITE);
            view.setBackground(shape(focused ? 0xffd4baff : 0xff342e42, focused ? 12 : 24));
        });
        view.setOnClickListener(listener);
        return view;
    }
}
