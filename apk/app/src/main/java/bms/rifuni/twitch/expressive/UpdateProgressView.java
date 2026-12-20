/* Added for STTV Expressive by Paowee on 2026-12-20. */
package bms.rifuni.twitch.expressive;

import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.os.Build;
import android.os.SystemClock;
import android.view.View;

final class UpdateProgressView extends View {
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Path wave = new Path();
    private final float dp;
    private int percent = -1;
    private boolean animate;

    UpdateProgressView(Context context) {
        super(context);
        dp = getResources().getDisplayMetrics().density;
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(4 * dp);
        paint.setStrokeCap(Paint.Cap.ROUND);
        paint.setStrokeJoin(Paint.Join.ROUND);
    }

    void setProgress(int value) {
        percent = value;
        animate = Build.VERSION.SDK_INT < 26 || ValueAnimator.areAnimatorsEnabled();
        invalidate();
    }

    private static float ease(float t) {
        t = Math.max(0, Math.min(1, t));
        return t * t * (3 - 2 * t);
    }

    @Override protected void onDraw(Canvas canvas) {
        float left = 2 * dp, right = getWidth() - left, y = getHeight() / 2f;
        float width = right - left;
        if (width <= 0) return;
        long time = animate ? SystemClock.uptimeMillis() : 0;
        float start = left, end = left + width * percent / 100f;
        if (percent < 0) {
            float t = animate ? time % 1800 / 1800f : .5f;
            start = left + width * ease((t - .3f) / .7f);
            end = left + width * ease(t / .7f);
        }

        // Allow for both rounded caps plus 4dp of visible space.
        float gap = 8 * dp;
        paint.setColor(0xff564e64);
        if (start - left > gap) canvas.drawLine(left, y, start - gap, y, paint);
        if (right - end > gap) canvas.drawLine(end + gap, y, right, y, paint);
        paint.setColor(0xffd4baff);
        if (right - end > gap) canvas.drawPoint(right, y, paint);
        if (end > start) {
            double phase = (time % 900) * (2 * Math.PI / 900);
            wave.rewind();
            for (float x = start; ; x = Math.min(end, x + 2 * dp)) {
                float offset = (float) Math.sin((x - left) * Math.PI / (16 * dp) - phase);
                float h = y + 3 * dp * offset;
                if (x == start) wave.moveTo(x, h);
                else wave.lineTo(x, h);
                if (x >= end) break;
            }
            canvas.drawPath(wave, paint);
        }
        if (animate && isShown() && getWindowVisibility() == VISIBLE) postInvalidateDelayed(32);
    }
}
