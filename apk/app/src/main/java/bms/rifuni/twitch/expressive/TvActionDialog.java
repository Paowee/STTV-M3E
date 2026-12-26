/* Added for STTV Expressive by Paowee. GPL-3.0. */
package bms.rifuni.twitch.expressive;

import android.app.Activity;
import android.app.Dialog;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.StateListDrawable;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.TextUtils;
import android.text.style.ForegroundColorSpan;
import android.text.style.RelativeSizeSpan;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.Window;
import android.widget.SeekBar;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import static android.view.ViewGroup.LayoutParams.MATCH_PARENT;
import static android.view.ViewGroup.LayoutParams.WRAP_CONTENT;

/** Local, D-pad driven action sheet. Only integer selections cross back into the WebView. */
final class TvActionDialog extends Dialog {
    final int session;
    private final Activity host;
    private final LinearLayout list;
    private int action = -1;
    private int choice;
    private int rgb = -1;
    private boolean centerDown;
    private Runnable onNavigate;
    private EditText input;
    private final boolean reader;
    private final boolean animations;
    private final float scale;

    interface Result {
        void selected(TvActionDialog dialog, int action, int choice);
    }

    TvActionDialog(Activity activity, int session, String json, Runnable navigate, Result result) throws JSONException {
        this(activity, session, new JSONObject(json), navigate, result);
    }

    private TvActionDialog(Activity activity, int session, JSONObject menu, Runnable navigate, Result result) throws JSONException {
        super(activity);
        this.host = activity;
        this.session = session;
        JSONArray rows = menu.getJSONArray("rows");
        reader = menu.has("body");
        if (menu.optBoolean("endMenu")) onNavigate = navigate;
        scale = menu.optBoolean("large") ? 1.12f : 1f;
        if (!reader && rows.length() == 0) throw new JSONException("Empty menu");
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        Window window = getWindow();
        window.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        window.setDimAmount(0.62f);
        if (menu.optBoolean("secure")) window.addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE);
        animations = menu.optBoolean("animate", true);
        if (!animations) window.setWindowAnimations(0);
        setCanceledOnTouchOutside(true);

        LinearLayout panel = new LinearLayout(host);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(16), dp(16), dp(16), dp(14));
        panel.setBackground(surface(0xff241f30, 26));
        TextView title = text(menu.getString("title"), 21, 0xfff7f2ff);
        title.setTypeface(Tools.notificationFont(host), Typeface.BOLD);
        title.setSingleLine();
        title.setEllipsize(TextUtils.TruncateAt.END);
        panel.addView(title);
        TextView subtitle = text(menu.optString("subtitle"), 14, 0xffd1c6e2);
        subtitle.setMaxLines(2);
        subtitle.setEllipsize(TextUtils.TruncateAt.END);
        subtitle.setPadding(dp(12), dp(3), dp(12), dp(10));
        if (subtitle.length() == 0) subtitle.setPadding(0, 0, 0, dp(8));
        panel.addView(subtitle);

        final int maxHeight = (int) (host.getResources().getDisplayMetrics().heightPixels * 0.84f);
        ScrollView scroll = new ScrollView(host) {
            @Override protected void onMeasure(int width, int height) {
                int available = maxHeight - title.getMeasuredHeight() - subtitle.getMeasuredHeight() - dp(30);
                super.onMeasure(width, MeasureSpec.makeMeasureSpec(Math.max(dp(48), available), MeasureSpec.AT_MOST));
            }
        };
        list = new LinearLayout(host);
        list.setOrientation(LinearLayout.VERTICAL);
        scroll.addView(list);
        panel.addView(scroll, MATCH_PARENT, WRAP_CONTENT);
        if (reader) {
            String content = menu.getString("body");
            if (!addAbout(content)) {
                TextView body = text(content, 15, 0xffeee8f7);
                body.setLineSpacing(dp(4), 1f);
                list.addView(body);
            }
            scroll.setFocusable(true);
        } else {
            if (menu.has("rgb")) addColorControls(menu.getInt("rgb"));
            if (session == 0 && menu.has("inputHint")) addInput(menu.getString("inputHint"));
            for (int i = 0; i < rows.length(); i++) addRow(rows.getJSONObject(i));
        }
        setContentView(panel);
        window.setLayout(Math.min(dp(reader || menu.optBoolean("wide") ? 620 : 450), (int) (host.getResources().getDisplayMetrics().widthPixels * 0.84f)), WRAP_CONTENT);
        setOnDismissListener(ignored -> result.selected(this, action, choice));
        int focus = menu.optInt("focus", 0);
        setOnShowListener(ignored -> {
            if (reader) {
                scroll.requestFocus();
                return;
            }
            View target = list.findViewWithTag(focus);
            if (target == null || !target.isFocusable()) {
                for (int i = 0; i < list.getChildCount(); i++) {
                    if (list.getChildAt(i).isFocusable()) {
                        target = list.getChildAt(i);
                        break;
                    }
                }
            }
            if (target == null) return;
            target.requestFocus();
            View selected = target;
            scroll.post(() -> {
                if (isShowing() && selected.isFocused()) {
                    scroll.scrollTo(0, Math.max(0, selected.getTop() - (scroll.getHeight() - selected.getHeight()) / 2));
                }
            });
        });
    }

    // Only the platform prompt receives the result. Action menus never receive text.
    static TvActionDialog maturePrompt(Activity activity, JSONObject labels, android.webkit.JsPromptResult result,
                                       Runnable closed) throws JSONException {
        JSONObject menu = new JSONObject()
                .put("title", labels.getString("title")).put("subtitle", labels.getString("help"))
                .put("inputHint", labels.getString("hint")).put("secure", true).put("focus", -2)
                .put("animate", labels.optBoolean("animate")).put("large", labels.optBoolean("large"))
                .put("rows", new JSONArray()
                        .put(new JSONObject().put("id", 0).put("label", labels.getString("confirm")))
                        .put(new JSONObject().put("id", 1).put("label", labels.getString("cancel"))));
        return new TvActionDialog(activity, 0, menu, null, (dialog, action, choice) -> {
            closed.run();
            if (action == 0 && !activity.isFinishing() && !activity.isDestroyed()) {
                result.confirm(dialog.input.getText().toString());
            } else result.cancel();
            dialog.input.getText().clear();
        });
    }

    private void addInput(String hint) {
        input = new EditText(host);
        input.setTag(-2);
        input.setHint(hint);
        input.setTextColor(Color.WHITE);
        input.setHintTextColor(0xffd1c6e2);
        input.setSingleLine();
        input.setSaveEnabled(false);
        input.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD);
        if (android.os.Build.VERSION.SDK_INT >= 26) input.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
        input.setImeOptions(android.view.inputmethod.EditorInfo.IME_ACTION_DONE |
                android.view.inputmethod.EditorInfo.IME_FLAG_NO_EXTRACT_UI);
        input.setOnEditorActionListener((v, key, event) -> {
            if (key != android.view.inputmethod.EditorInfo.IME_ACTION_DONE) return false;
            action = 0;
            dismiss();
            return true;
        });
        list.addView(input, MATCH_PARENT, dp(52));
    }

    private int dp(int value) {
        return Math.round(value * host.getResources().getDisplayMetrics().density);
    }

    private GradientDrawable surface(int color, int radius) {
        GradientDrawable shape = new GradientDrawable();
        shape.setColor(color);
        shape.setCornerRadius(dp(radius));
        return shape;
    }

    private TextView text(String value, int size, int color) {
        TextView view = new TextView(host);
        view.setTypeface(Tools.notificationFont(host));
        view.setTextSize(size * scale);
        view.setTextColor(color);
        view.setGravity(Gravity.CENTER_VERTICAL);
        view.setPadding(dp(12), 0, dp(12), 0);
        view.setText(value);
        return view;
    }

    // The frozen reader supplies localized text with one fixed diagnostics line.
    private boolean addAbout(String content) {
        String[] lines = content.split("\\n+");
        if (lines.length < 5 || !lines[1].startsWith("Apk: ")
                || !lines[2].equals("https://github.com/Paowee/STTV-M3E")) return false;

        String[] fields = lines[1].substring(5).split(" (?:Web|Webview|Device|Sdk): ");
        if (fields.length != 4 && fields.length != 5) return false;
        final int lavender = 0xffd6baff, mint = 0xff95ebd4, ink = 0xfff7f2ff, muted = 0xffd1c6e2;
        LinearLayout info = new LinearLayout(host);
        info.setOrientation(LinearLayout.VERTICAL);
        info.setPadding(0, dp(9), 0, dp(9));
        info.setBackground(surface(0xff382c4d, 16));
        info.addView(text(lines[0] + "  ·  " + fields[0], 17, lavender));
        info.addView(text(lines[2], 13, mint));
        info.addView(text(fields[fields.length - 2] + "  ·  SDK " + fields[fields.length - 1], 13, ink));
        info.addView(text("Web " + fields[1] + (fields.length == 5 ? "  ·  WebView " + fields[2] : ""), 13, muted));
        info.addView(text(lines[3], 13, muted));
        list.addView(info, MATCH_PARENT, WRAP_CONTENT);

        for (int i = 4; i < lines.length; i++) {
            String line = lines[i].replaceFirst("\\.(?=\\p{Lu})", ". ");
            boolean link = line.startsWith("https://");
            boolean credit = line.startsWith("SmartTwitchTV");
            boolean footer = i == lines.length - 1;
            TextView row = text(line, link || credit || footer ? 13 : 14,
                    footer ? lavender : link || credit ? mint : ink);
            row.setPadding(dp(12), dp(link || credit || i == 5 ? 1 : 8), dp(12), dp(footer ? 8 : 0));
            row.setLineSpacing(dp(1), 1f);
            list.addView(row, MATCH_PARENT, WRAP_CONTENT);
        }
        list.setPadding(0, 0, 0, dp(6));
        return true;
    }

    private void addColorControls(int color) {
        rgb = color & 0xffffff;
        TextView preview = text("", 16, Color.WHITE);
        preview.setGravity(Gravity.CENTER);
        list.addView(preview, MATCH_PARENT, dp(48));
        Runnable paint = () -> {
            preview.setBackground(surface(0xff000000 | rgb, 14));
            int brightness = Color.red(rgb) * 299 + Color.green(rgb) * 587 + Color.blue(rgb) * 114;
            preview.setTextColor(brightness >= 140000 ? Color.BLACK : Color.WHITE);
            preview.setText(String.format(java.util.Locale.ROOT, "#%06X", rgb));
        };
        paint.run();
        for (int i = 0; i < 3; i++) {
            final int shift = 16 - i * 8;
            final String channel = "RGB".substring(i, i + 1);
            LinearLayout line = new LinearLayout(host);
            line.setGravity(Gravity.CENTER_VERTICAL);
            TextView value = text(channel + "  " + ((rgb >> shift) & 255), 15, Color.WHITE);
            line.addView(value, dp(98), dp(48));
            SeekBar bar = new SeekBar(host);
            bar.setTag(-2 - i);
            bar.setContentDescription(channel);
            bar.setMax(255);
            bar.setKeyProgressIncrement(1);
            bar.setProgress((rgb >> shift) & 255);
            bar.setOnFocusChangeListener((v, focused) -> line.setBackground(focused ? surface(0xff573486, 14) : null));
            bar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
                @Override public void onProgressChanged(SeekBar bar, int amount, boolean fromUser) {
                    rgb = (rgb & ~(255 << shift)) | (amount << shift);
                    value.setText(channel + "  " + amount);
                    paint.run();
                }
                @Override public void onStartTrackingTouch(SeekBar bar) {}
                @Override public void onStopTrackingTouch(SeekBar bar) {}
            });
            line.addView(bar, new LinearLayout.LayoutParams(0, dp(48), 1f));
            list.addView(line, MATCH_PARENT, WRAP_CONTENT);
        }
    }

    private void addRow(JSONObject item) throws JSONException {
        int id = item.getInt("id");
        String label = item.getString("label");
        TextView row = text(label, 16, Color.WHITE);
        row.setTag(id);
        int icon = iconFor(item.optString("icon"));
        if (item.has("swatch")) {
            GradientDrawable swatch = surface(0xff000000 | item.getInt("swatch"), 7);
            swatch.setStroke(dp(1), 0x88ffffff);
            swatch.setBounds(0, 0, dp(24), dp(24));
            row.setCompoundDrawablesRelative(swatch, null, null, null);
            row.setCompoundDrawablePadding(dp(14));
        } else if (icon != 0) {
            row.setCompoundDrawablesRelativeWithIntrinsicBounds(icon, 0, 0, 0);
            row.setCompoundDrawablePadding(dp(14));
        }
        String detail = item.optString("detail");
        if (!detail.isEmpty()) {
            SpannableStringBuilder lines = new SpannableStringBuilder(label).append("\n").append(detail);
            lines.setSpan(new RelativeSizeSpan(0.84f), label.length() + 1, lines.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            lines.setSpan(new ForegroundColorSpan(0xffe0d6f2), label.length() + 1, lines.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            row.setText(lines);
        }
        if (item.optBoolean("info")) {
            row.setPadding(dp(12), dp(6), dp(12), dp(16));
            list.addView(row, MATCH_PARENT, WRAP_CONTENT);
            return;
        }
        if (item.optBoolean("selected")) row.setSelected(true);
        row.setMinHeight(dp(44));
        row.setPadding(dp(14), dp(6), dp(14), dp(6));
        StateListDrawable states = new StateListDrawable();
        states.addState(new int[]{android.R.attr.state_pressed}, surface(0xff5c3995, 16));
        states.addState(new int[]{android.R.attr.state_focused}, surface(0xff7247b2, 16));
        states.addState(new int[]{android.R.attr.state_selected}, surface(0xff473559, 16));
        states.addState(new int[]{}, surface(0xff342e41, 16));
        if (animations) {
            states.setEnterFadeDuration(90);
            states.setExitFadeDuration(90);
        }
        row.setBackground(states);
        JSONArray values = item.optJSONArray("values");
        int[] index = {item.optInt("index")};
        if (values != null && values.length() > 0) {
            if (index[0] < 0 || index[0] >= values.length()) index[0] = 0;
            Runnable update = () -> row.setText(label + "     ‹  " + values.optString(index[0]) + "  ›");
            update.run();
            row.setOnKeyListener((v, code, event) -> {
                if (code != KeyEvent.KEYCODE_DPAD_LEFT && code != KeyEvent.KEYCODE_DPAD_RIGHT) return false;
                if (event.getAction() == KeyEvent.ACTION_DOWN) {
                    int delta = code == KeyEvent.KEYCODE_DPAD_LEFT ? -1 : 1;
                    index[0] = (index[0] + delta + values.length()) % values.length();
                    update.run();
                }
                return true;
            });
        }
        row.setFocusable(true);
        row.setOnClickListener(v -> {
            action = id;
            choice = rgb >= 0 ? rgb : index[0];
            dismiss();
        });
        setAvailable(row, item.optBoolean("enabled", true));
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT);
        params.topMargin = dp(4);
        list.addView(row, params);
    }

    private static int iconFor(String icon) {
        switch (icon) {
            case "following": return R.drawable.menu_following;
            case "channel": return R.drawable.menu_channel;
            case "history": return R.drawable.menu_history;
            case "blocked": return R.drawable.menu_blocked;
            case "add": return R.drawable.menu_add;
            case "account": return R.drawable.menu_account;
            default: return 0;
        }
    }

    private void setAvailable(TextView row, boolean enabled) {
        row.setEnabled(enabled);
        row.setFocusable(enabled);
        row.setAlpha(enabled ? 1f : 0.55f);
    }

    void updateRow(int id, String label, boolean enabled) {
        TextView row = list.findViewWithTag(id);
        if (row == null) return;
        row.setText(label);
        setAvailable(row, enabled);
    }

    @Override public boolean dispatchKeyEvent(KeyEvent event) {
        int code = event.getKeyCode();
        if (onNavigate != null && event.getAction() == KeyEvent.ACTION_DOWN
                && code >= KeyEvent.KEYCODE_DPAD_UP && code <= KeyEvent.KEYCODE_DPAD_CENTER) {
            onNavigate.run();
            onNavigate = null;
        }
        if (code == KeyEvent.KEYCODE_DPAD_CENTER || code == KeyEvent.KEYCODE_ENTER || code == KeyEvent.KEYCODE_NUMPAD_ENTER) {
            // The press that opened this window started in the WebView.
            if (event.getAction() == KeyEvent.ACTION_DOWN) {
                if (event.getRepeatCount() > 0) return true;
                centerDown = true;
            } else {
                if (!centerDown) return true;
                centerDown = false;
                if (reader && !event.isCanceled()) dismiss();
            }
            if (reader) return true;
        }
        return super.dispatchKeyEvent(event);
    }
}
