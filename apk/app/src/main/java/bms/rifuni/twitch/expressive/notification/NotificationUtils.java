/*
 * Copyright (c) 2017–present Felipe de Leon <fglfgl27@gmail.com>
 *
 * This file is part of SmartTwitchTV <https://github.com/fgl27/SmartTwitchTV>
 *
 * SmartTwitchTV is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * SmartTwitchTV is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with SmartTwitchTV.  If not, see <https://github.com/fgl27/SmartTwitchTV/blob/master/LICENSE>.
 *
 */
/* Modified for STTV Expressive by Paowee on 2026-12-20. */

package bms.rifuni.twitch.expressive.notification;

import static androidx.core.content.ContextCompat.getSystemService;
import static bms.rifuni.twitch.expressive.Tools.getBoolean;
import static com.google.gson.JsonParser.parseString;

import android.annotation.SuppressLint;
import android.annotation.TargetApi;
import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BlurMaskFilter;
import android.graphics.Point;
import android.graphics.drawable.InsetDrawable;
import android.graphics.drawable.ShapeDrawable;
import android.graphics.drawable.shapes.RoundRectShape;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Handler;
import android.util.Log;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.View;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import androidx.core.app.NotificationCompat;
import androidx.core.graphics.drawable.RoundedBitmapDrawable;
import androidx.core.graphics.drawable.RoundedBitmapDrawableFactory;
import bms.rifuni.twitch.expressive.Constants;
import bms.rifuni.twitch.expressive.R;
import bms.rifuni.twitch.expressive.Tools;
import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.reflect.TypeToken;
import java.io.IOException;
import java.lang.reflect.Type;
import java.net.MalformedURLException;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TimeZone;
import java.util.concurrent.ThreadLocalRandom;
import net.grandcentrix.tray.AppPreferences;

public final class NotificationUtils {

    private static final String TAG = "STTV_NotificationUtils";
    private static final int DEFAULT_LIVE_TOAST_DURATION_SECONDS = 7;

    private static final Type MapStringType = new TypeToken<Map<String, StreamObj>>() {}.getType();

    private static final int[] ToastPositions = {
        Gravity.RIGHT | Gravity.TOP, //0
        Gravity.CENTER_HORIZONTAL | Gravity.TOP, //1
        Gravity.LEFT | Gravity.TOP, //2
        Gravity.LEFT | Gravity.BOTTOM, //3
        Gravity.CENTER_HORIZONTAL | Gravity.BOTTOM, //4
        Gravity.RIGHT | Gravity.BOTTOM //5
    };

    private static class StreamObj {

        private final String game_name;
        private final String title;

        private StreamObj(String game, String title) {
            this.game_name = game;
            this.title = title;
        }
    }

    private static class LogoObj {

        private final String logo;
        private final String display_name;

        private LogoObj(String logo, String display_name) {
            this.logo = logo;
            this.display_name = display_name;
        }
    }

    private static class NotifyList {

        private final boolean isGame;
        private final int notificationTitle;
        private final String game;
        private final String name;
        private final Bitmap logo;
        private final String title;
        private final boolean live;

        NotifyList(boolean isGame, int notificationTitle, String game, String name, Bitmap logo, String title, boolean live) {
            this.isGame = isGame;
            this.notificationTitle = notificationTitle;
            this.game = game;
            this.name = name;
            this.logo = logo;
            this.title = title;
            this.live = live;
        }
    }

    public static JsonArray GetLiveStreamsList(String UserId, AppPreferences appPreferences) {
        if (Tools.hasTokens(UserId, appPreferences)) {
            return GetUserLiveStreams(UserId, appPreferences, true);
        }

        return null;
    }

    private static JsonArray GetUserLiveStreams(String UserId, AppPreferences appPreferences, Boolean tryAgain) {
        JsonArray StreamsResult = new JsonArray();
        boolean HttpRequestSuccess = false;

        try {
            Set<String> TempArray = new HashSet<>();

            JsonArray TempStreams;

            Tools.ResponseObj response;

            JsonObject obj;
            JsonObject pagination;

            int StreamsSize;
            int AddedToArray;
            int status;

            String id;
            String url;
            String cursor = null;
            String[][] DEFAULT_HEADERS = {
                { Constants.BASE_HEADERS[0][0], Tools.getString(Constants.PREF_CLIENT_ID, null, appPreferences) },
                { Constants.BASE_HEADERS[1][0], Tools.getString(UserId + Constants.PREF_ACCESS_TOKEN, null, appPreferences) }
            };

            do { //Get all user fallowed live channels
                url = String.format(
                    Locale.US,
                    "https://api.twitch.tv/helix/streams/followed?first=100%s&user_id=%s",
                    cursor != null ? "&after=" + cursor : "",
                    UserId
                );

                StreamsSize = 0;
                AddedToArray = 0;

                for (int i = 0; i < 3; i++) {
                    response = Tools.Internal_MethodUrl(
                        url,
                        Constants.DEFAULT_HTTP_TIMEOUT + (Constants.DEFAULT_HTTP_EXTRA_TIMEOUT * i),
                        null,
                        null,
                        0,
                        DEFAULT_HEADERS
                    );

                    if (response != null) {
                        status = response.status;

                        if (status == 200) {
                            HttpRequestSuccess = true;

                            obj = parseString(response.responseText).getAsJsonObject();

                            if (obj.isJsonObject() && obj.has("data") && !obj.get("data").isJsonNull()) {
                                TempStreams = obj.get("data").getAsJsonArray(); //Get the follows array
                                StreamsSize = TempStreams.size();
                                pagination = obj.get("pagination").getAsJsonObject();

                                cursor = pagination.isJsonObject() && pagination.has("cursor") && !pagination.get("cursor").isJsonNull()
                                    ? pagination.get("cursor").getAsString()
                                    : null;

                                if (StreamsSize == 0) {
                                    break;
                                }

                                for (int j = 0; j < StreamsSize; j++) {
                                    obj = TempStreams.get(j).getAsJsonObject(); //Get the position in the follows

                                    if (obj.isJsonObject() && !obj.get("id").isJsonNull()) { //Prevent null channelObj or Broadcast id
                                        id = obj.get("id").getAsString(); //Broadcast id

                                        if (!TempArray.contains(id)) { //Prevent add duplicated or empty obj and infinity loop
                                            TempArray.add(id);
                                            AddedToArray++;
                                            StreamsResult.add(obj);
                                        }
                                    }
                                }
                            }
                            break;
                        } else if (status == 401 || status == 403) {
                            if (tryAgain && Tools.refreshTokens(UserId, appPreferences)) {
                                return GetUserLiveStreams(UserId, appPreferences, false);
                            } else if (!tryAgain) {
                                break;
                            }
                        }
                    }
                }
            } while (StreamsSize > 0 && AddedToArray > 0 && cursor != null && !cursor.equals("")); //last array was empty or didn't had noting new
        } catch (Exception e) {
            Tools.recordException(TAG, "GetLiveStreamsListToken e ", e);
        }

        //Log.i(TAG, "GetLiveStreamsListToken StreamsResult " + StreamsResult.size());

        //If stream result is null the http request fail else even streams.size() < 1 that is the result
        return HttpRequestSuccess ? StreamsResult : null;
    }

    private static Map<String, LogoObj> GetStreamNotificationsLogo(
        JsonArray streams,
        String UserId,
        AppPreferences appPreferences,
        Boolean tryAgain
    ) {
        Map<String, LogoObj> logoMap = new HashMap<>();

        String randomImg = "?" + ThreadLocalRandom.current().nextInt(1, 1000000);

        int StreamsSize = streams.size();
        int counter = 0;
        int status;

        String id;
        JsonObject obj;
        StringBuilder channels = new StringBuilder();
        String url;
        Tools.ResponseObj response;
        JsonArray TempStreams;

        String[][] DEFAULT_HEADERS = {
            { Constants.BASE_HEADERS[0][0], Tools.getString(Constants.PREF_CLIENT_ID, null, appPreferences) },
            { Constants.BASE_HEADERS[1][0], Tools.getString(UserId + Constants.PREF_ACCESS_TOKEN, null, appPreferences) }
        };

        for (int i = 0; i < StreamsSize; i++) {
            obj = streams.get(i).getAsJsonObject(); //Get the position in the follows array
            id = obj.get("user_id").getAsString(); //channel id
            channels.append("&id=").append(id);
            counter++;

            if (counter == 100 || counter == StreamsSize) {
                url = String.format(Locale.US, "https://api.twitch.tv/helix/users?first=100%s", channels);
                channels = new StringBuilder();
                StreamsSize = 0;

                for (int y = 0; y < 3; y++) {
                    response = Tools.Internal_MethodUrl(
                        url,
                        Constants.DEFAULT_HTTP_TIMEOUT + (Constants.DEFAULT_HTTP_EXTRA_TIMEOUT * i),
                        null,
                        null,
                        0,
                        DEFAULT_HEADERS
                    );

                    if (response != null) {
                        status = response.status;

                        if (status == 200) {
                            obj = parseString(response.responseText).getAsJsonObject();

                            if (obj.isJsonObject() && obj.has("data") && !obj.get("data").isJsonNull()) {
                                TempStreams = obj.get("data").getAsJsonArray(); //Get the follows array
                                StreamsSize = TempStreams.size();

                                for (int j = 0; j < StreamsSize; j++) {
                                    obj = TempStreams.get(j).getAsJsonObject(); //Get the position in the array

                                    if (obj.isJsonObject() && obj.has("profile_image_url") && !obj.get("profile_image_url").isJsonNull()) { //Prevent null img
                                        id = obj.get("id").getAsString(); //Channel id
                                        logoMap.put(
                                            id,
                                            new LogoObj(
                                                obj.get("profile_image_url").getAsString() + randomImg,
                                                obj.has("display_name") ? obj.get("display_name").getAsString() : null
                                            )
                                        );
                                    }
                                }
                            }
                            break;
                        } else if (status == 401 || status == 403) {
                            if (tryAgain && Tools.refreshTokens(UserId, appPreferences)) {
                                return GetStreamNotificationsLogo(streams, UserId, appPreferences, false);
                            } else if (!tryAgain) {
                                break;
                            }
                        }
                    }
                }
            }
        }

        return logoMap;
    }

    private static void GetStreamNotifications(
        Map<String, StreamObj> oldLive,
        JsonArray streams,
        String UserId,
        AppPreferences appPreferences,
        int Repeat,
        long NotifySinceTimeMs,
        Context context,
        boolean DoStreamLive,
        boolean DoStreamTitle,
        boolean DoStreamGame,
        ArrayList<NotifyList> result
    ) {
        Map<String, StreamObj> currentLive = new HashMap<>();
        Map<String, LogoObj> mapLogo = GetStreamNotificationsLogo(streams, UserId, appPreferences, true);
        boolean mapEmpty = mapLogo.isEmpty();

        int StreamsSize = streams.size();

        String id;
        String user_id;
        String game;
        String display_name;
        String title;

        boolean isLive;

        JsonObject obj;

        SimpleDateFormat input = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US);
        input.setTimeZone(TimeZone.getTimeZone("UTC"));
        Date date;
        long timeMsNow = new Date().getTime();

        String StreamCreated_at;
        boolean NotifyTime;

        int notificationTitle;

        boolean gameChange;
        boolean titleChange;
        StreamObj TempObj;
        LogoObj currentLogo;

        try {
            //There is no need to check for obj.isJsonObject() && !obj.get("_id").isJsonNull() and etc here as was already checked before reaching here
            for (int i = 0; i < StreamsSize; i++) {
                obj = streams.get(i).getAsJsonObject(); //Get the position in the follows array
                id = obj.get("id").getAsString(); //Broadcast id
                user_id = obj.get("user_id").getAsString(); //Channel id
                currentLogo = !mapEmpty && mapLogo.containsKey(user_id) ? mapLogo.get(user_id) : null;

                display_name = !obj.get("user_name").isJsonNull() ? obj.get("user_name").getAsString() : null;
                //When stream comes online in the first 1 to 3 minutes, the display name may be an empty string
                if ((display_name == null || display_name.isEmpty()) && currentLogo != null) {
                    display_name = currentLogo.display_name;
                }
                if (display_name == null || display_name.isEmpty()) {
                    display_name = !obj.get("user_login").isJsonNull() ? obj.get("user_login").getAsString() : null;
                }

                if (display_name != null) {
                    game = !obj.get("game_name").isJsonNull() ? obj.get("game_name").getAsString() : "";
                    title = !obj.get("title").isJsonNull() ? obj.get("title").getAsString() : "";

                    currentLive.put(id, new StreamObj(game, title));
                    isLive = !obj.get("type").isJsonNull() && (obj.get("type").getAsString()).contains("live");

                    notificationTitle = 0;

                    if (!oldLive.containsKey(id)) {
                        if (DoStreamLive) {
                            NotifyTime = true;

                            if (NotifySinceTimeMs > 0) { //NotifySinceTimeMs == 0 check is disable
                                StreamCreated_at = !obj.get("started_at").isJsonNull() ? obj.get("started_at").getAsString() : null;

                                if (StreamCreated_at != null) {
                                    date = input.parse(StreamCreated_at);

                                    if (date != null) {
                                        NotifyTime = NotifySinceTimeMs > (timeMsNow - date.getTime());
                                    }
                                }
                            }

                            if (NotifyTime) notificationTitle = R.string.notification_live;
                        }
                    } else if (DoStreamTitle || DoStreamGame) {
                        TempObj = oldLive.get(id);
                        gameChange = DoStreamGame && TempObj != null && !Objects.equals(TempObj.game_name, game);
                        titleChange = DoStreamTitle && TempObj != null && !Objects.equals(TempObj.title, title);

                        if (gameChange || titleChange) {
                            if (gameChange && titleChange) notificationTitle = R.string.notification_title_game;
                            else if (gameChange) notificationTitle = R.string.notification_game;
                            else notificationTitle = R.string.notification_title;
                        }
                    }

                    if (notificationTitle != 0) {
                        NotifyListResultAdd(
                            new NotifyList(
                                false,
                                notificationTitle,
                                game,
                                display_name,
                                GetBitmap(currentLogo != null ? currentLogo.logo : Constants.LOGO_404),
                                title,
                                isLive
                            ),
                            Repeat,
                            result
                        );
                    }
                }
            }
        } catch (Exception e) {
            Tools.recordException(TAG, "GetNotifications e ", e);
        }

        SaveOldStreamList(currentLive, appPreferences, UserId);
    }

    private static void NotifyListResultAdd(NotifyList notifyList, int Repeat, ArrayList<NotifyList> result) {
        //Toast can only run for about 3s allow the user to repeat same notification
        for (int x = 0; x < Repeat; x++) {
            result.add(notifyList);
        }
    }

    private static void SetOldLiveList(JsonArray streams, String UserId, AppPreferences appPreferences) {
        Map<String, StreamObj> currentLive = new HashMap<>();
        JsonObject obj;
        JsonObject ChannelObj;
        int StreamsSize = streams.size();

        try {
            for (int i = 0; i < StreamsSize; i++) {
                //There is no need to check for obj.isJsonObject() && !obj.get("_id").isJsonNull() here as was already checked before reaching here
                obj = streams.get(i).getAsJsonObject(); //Get the position in the follows array
                ChannelObj = obj.get("channel").getAsJsonObject(); //Get the channel obj in position

                currentLive.put(
                    obj.get("_id").getAsString(),
                    new StreamObj(
                        !ChannelObj.get("game_name").isJsonNull() ? ChannelObj.get("game_name").getAsString() : "",
                        !ChannelObj.get("title").isJsonNull() ? ChannelObj.get("title").getAsString() : ""
                    )
                );
            }
        } catch (Exception e) {
            Tools.recordException(TAG, "SetOldList e ", e);
        }

        SaveOldStreamList(currentLive, appPreferences, UserId);
    }

    private static void SaveOldStreamList(Map<String, StreamObj> currentLive, AppPreferences appPreferences, String UserId) {
        appPreferences.put(UserId + Constants.PREF_NOTIFY_OLD_STREAM_LIST, new Gson().toJson(currentLive));
    }

    private static Bitmap GetBitmap(String url) {
        URL newUrl = null;
        Bitmap bmp = null;

        try {
            newUrl = new URL(url);
        } catch (MalformedURLException ignored) {}

        if (newUrl != null) {
            try {
                bmp = BitmapFactory.decodeStream(newUrl.openConnection().getInputStream());
            } catch (IOException ignored) {}
        }

        return bmp;
    }

    public static void CheckNotifications(String UserId, AppPreferences appPreferences, Handler ToastHandler, Context context) {
        try {
            ArrayList<NotifyList> NotifyListResult = new ArrayList<>();

            boolean DoStreamLive = Tools.getBoolean(Constants.PREF_NOTIFICATION_STREAM_LIVE, false, appPreferences);
            boolean DoStreamTitle = Tools.getBoolean(Constants.PREF_NOTIFICATION_STREAM_TITLE, false, appPreferences);
            boolean DoStreamGame = Tools.getBoolean(Constants.PREF_NOTIFICATION_STREAM_GAME, false, appPreferences);

            int Repeat = Tools.getInt(Constants.PREF_NOTIFICATION_REPEAT, 1, appPreferences);

            long NotifySinceTimeMs = Tools.getLong(Constants.PREF_NOTIFICATION_SINCE_TIME, 0, appPreferences);

            String tempOldLiveList;

            if (DoStreamLive || DoStreamTitle || DoStreamGame) {
                JsonArray streams = GetLiveStreamsList(UserId, appPreferences);

                //If stream result is null the http request fail else even streams.size() < 1 that is the result
                if (streams != null) {
                    tempOldLiveList = Tools.getString(UserId + Constants.PREF_NOTIFY_OLD_STREAM_LIST, null, appPreferences);

                    //Null list was never created or user changed
                    if (tempOldLiveList != null) {
                        GetStreamNotifications(
                            new Gson().fromJson(tempOldLiveList, MapStringType),
                            streams,
                            UserId,
                            appPreferences,
                            Repeat,
                            NotifySinceTimeMs,
                            context,
                            DoStreamLive,
                            DoStreamTitle,
                            DoStreamGame,
                            NotifyListResult
                        );
                    } else {
                        SetOldLiveList(streams, UserId, appPreferences);
                    }
                }
            }

            int ResultSize = NotifyListResult.size();

            if (ResultSize > 0) {
                int ToastPosition = Tools.getInt(Constants.PREF_NOTIFICATION_POSITION, 0, appPreferences);

                //Get the width base on screen size and position
                WindowManager window = (WindowManager) context.getSystemService(Context.WINDOW_SERVICE);
                int LayoutWidth = 0;
                int ImageSize = 0;
                int ImageSizeHeight = 0;
                float textSizeSmall = 0;
                float textSizeBig = 0;

                if (window != null) {
                    //TODO check deprecation
                    Point ScreenSize = Tools.ScreenSize(window.getDefaultDisplay());

                    //The device may be a phone that changes from landscape to portrait
                    //Get the bigger value at the time ou the notification
                    int max = Math.max(ScreenSize.x, ScreenSize.y);
                    int min = Math.min(ScreenSize.x, ScreenSize.y);

                    float width = max / 100.0f;
                    LayoutWidth = (int) (width * 40.0f);

                    //Prevent notification bigger then the screen
                    LayoutWidth = Math.min(LayoutWidth, (min - (min / 100)));

                    ImageSize = (int) (LayoutWidth / 5.0f);
                    ImageSizeHeight = (int) (ImageSize * 1.5f);

                    //Scale the text to screen size and density
                    float ScaleDensity = width / (context.getResources().getDisplayMetrics().density / 2.0f);
                    textSizeSmall = 0.62f * ScaleDensity;
                    textSizeBig = 0.68f * ScaleDensity;
                }

                long delayMs = 0;
                long liveDurationMs = GetLiveToastDurationMs(appPreferences);
                for (NotifyList notification : NotifyListResult) {
                    long durationMs = notification.notificationTitle == R.string.notification_live ? liveDurationMs : 0;
                    ShowNotification(
                        notification,
                        delayMs,
                        durationMs,
                        ToastHandler,
                        context,
                        ToastPosition,
                        LayoutWidth,
                        ImageSize,
                        ImageSizeHeight,
                        textSizeSmall,
                        textSizeBig,
                        appPreferences
                    );
                    delayMs += durationMs > 0 ? durationMs + 500L : 5000L;
                }

                appPreferences.put(Constants.PREF_NOTIFICATION_WILL_END, System.currentTimeMillis() + delayMs);
            }
        } catch (Exception e) {
            Tools.recordException(TAG, "CheckNotifications e ", e);
        }
    }

    private static void ShowNotification(
        NotifyList NotifyListResult,
        long delayMs,
        long durationMs,
        Handler ToastHandler,
        Context context,
        int ToastPosition,
        int LayoutWidth,
        int ImageSize,
        int ImageSizeHeight,
        float textSizeSmall,
        float textSizeBig,
        AppPreferences appPreferences
    ) {
        ToastHandler.postDelayed(
            () -> {
                try {
                    DoToast(
                        NotifyListResult,
                        durationMs,
                        context,
                        ToastPosition,
                        LayoutWidth,
                        ImageSize,
                        ImageSizeHeight,
                        textSizeSmall,
                        textSizeBig,
                        appPreferences
                    );
                } catch (Exception e) { //Exception caused on android 8.1 and up when notification fail to
                    Tools.recordException(TAG, "ShowNotification e ", e);
                }
            },
            delayMs
        );
    }

    @SuppressLint("InflateParams")
    private static void DoToast(
        NotifyList result,
        long durationMs,
        Context context,
        int ToastPosition,
        int LayoutWidth,
        int ImageSize,
        int ImageSizeHeight,
        float textSizeSmall,
        float textSizeBig,
        AppPreferences appPreferences
    ) {
        boolean isAppInBackGround = !Tools.getBoolean(Constants.PREF_APP_RUNNING, false, appPreferences);

        boolean started = result.notificationTitle == R.string.notification_live;
        String heading = started ? context.getString(result.notificationTitle, result.name) : context.getString(result.notificationTitle);

        //https://developer.android.com/about/versions/11/behavior-changes-11#toasts
        NotificationService service = context instanceof NotificationService ? (NotificationService) context : null;
        if (service != null && !isAppInBackGround) return;
        String message = context.getString(R.string.short_app_name) + " - " + (started ? heading : heading + ": " + result.name);
        Runnable nativeAlert = () -> Toast.makeText(context, message, Toast.LENGTH_LONG).show();
        if (isAppInBackGround && (service == null || !service.canShowCard())) {
            nativeAlert.run();
            return;
        }

        LayoutInflater inflater = (LayoutInflater) context.getSystemService(Context.LAYOUT_INFLATER_SERVICE);

        View layout;

        if (inflater != null) {
            layout = inflater.inflate(R.layout.custom_toast, null);
        } else return;

        LinearLayout layout_text = layout.findViewById(R.id.text_holder);

        if (result.isGame) {
            LayoutWidth = (int) (LayoutWidth * 0.6f);
        }

        // Keep the whole card, including the avatar and padding, within the TV safe area.
        android.util.DisplayMetrics display = context.getResources().getDisplayMetrics();
        int gravity = ToastPositions[ToastPosition];
        float inset = gravity == (Gravity.TOP | Gravity.RIGHT) ? 0.04f : 0.05f;
        int insetX = Math.round(display.widthPixels * inset);
        int insetY = Math.round(display.heightPixels * inset);
        // Keep the soft edge inside the toast window. Only the small toast uses software blur.
        int pad = Math.round(9 * display.density);
        int offset = Math.round(2 * display.density);
        float radius = context.getResources().getDimension(R.dimen.live_card_radius);
        float[] corners = {radius, radius, radius, radius, radius, radius, radius, radius};
        ShapeDrawable shadow = new ShapeDrawable(new RoundRectShape(corners, null, null));
        shadow.getPaint().setColor(0x45000000);
        shadow.getPaint().setMaskFilter(new BlurMaskFilter(5 * display.density, BlurMaskFilter.Blur.OUTER));
        FrameLayout window = new FrameLayout(context);
        window.setLayerType(View.LAYER_TYPE_SOFTWARE, null);
        // OUTER leaves the shape interior clear. Match its bounds to the card so
        // bright video cannot show through a gap between the card and its shadow.
        window.setPadding(pad, pad - offset, pad, pad + offset);
        window.setBackground(new InsetDrawable(shadow, pad, window.getPaddingTop(), pad, window.getPaddingBottom()));
        window.addView(layout, FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT);

        int available = display.widthPixels - 2 * (insetX + pad) - layout.getPaddingLeft() - layout.getPaddingRight() - ImageSize;
        int maxWidth = LayoutWidth > 0 ? Math.min(LayoutWidth, available) : available;
        int maxTextWidth = Math.max(1, maxWidth - layout_text.getPaddingLeft() - layout_text.getPaddingRight());

        TextView not_title = layout.findViewById(R.id.not_title);
        TextView name = layout.findViewById(R.id.name);
        TextView title = layout.findViewById(R.id.title);
        TextView game = layout.findViewById(R.id.game);

        if (started) {
            name.setVisibility(View.GONE);
            game.setCompoundDrawablesWithIntrinsicBounds(R.drawable.circle, 0, 0, 0);
        } else if (!result.isGame) {
            name.setCompoundDrawablesWithIntrinsicBounds(result.live ? R.drawable.circle : R.drawable.ic_refresh, 0, 0, 0);
        }

        Typeface font = Tools.notificationFont(context);
        not_title.setTypeface(font, Typeface.BOLD);
        name.setTypeface(font, Typeface.BOLD);
        title.setTypeface(font);
        game.setTypeface(font);

        // Wrap to the widest row, with the same ceiling for every line.
        not_title.setMaxWidth(maxTextWidth);
        name.setMaxWidth(maxTextWidth);
        title.setMaxWidth(maxTextWidth);
        game.setMaxWidth(maxTextWidth);
        not_title.setText(heading);
        name.setText(result.name);
        title.setText(result.title.trim());
        game.setText(result.game);

        if (LayoutWidth > 0) {
            not_title.setTextSize(TypedValue.COMPLEX_UNIT_DIP, textSizeBig);
            name.setTextSize(TypedValue.COMPLEX_UNIT_DIP, textSizeBig);
            title.setTextSize(TypedValue.COMPLEX_UNIT_DIP, textSizeSmall);
            game.setTextSize(TypedValue.COMPLEX_UNIT_DIP, textSizeSmall);
        }

        ImageView image = layout.findViewById(R.id.image);
        Bitmap bmp = result.logo;
        if (bmp != null) {
            if (LayoutWidth > 0) {
                image.getLayoutParams().width = ImageSize;
                image.getLayoutParams().height = result.isGame ? ImageSizeHeight : ImageSize;
                bmp = Bitmap.createScaledBitmap(bmp, ImageSize, image.getLayoutParams().height, true);
            }

            if (result.isGame) {
                image.setImageBitmap(bmp);
            } else {
                RoundedBitmapDrawable avatar = RoundedBitmapDrawableFactory.create(image.getResources(), bmp);
                avatar.setCornerRadius(Math.min(avatar.getIntrinsicWidth(), avatar.getIntrinsicHeight()) * 0.28f);
                image.setImageDrawable(avatar);
            }
        } else image.setImageResource(android.R.color.transparent);

        boolean centered = (gravity & Gravity.HORIZONTAL_GRAVITY_MASK) == Gravity.CENTER_HORIZONTAL;
        if (service != null) {
            service.showCard(window, gravity, centered ? 0 : insetX, insetY, durationMs > 0 ? durationMs : 3500L, nativeAlert);
            return;
        }

        // System toasts expire before the selected duration. Keep a single foreground
        // card attached for the full interval without stealing focus from the WebView.
        if (started && durationMs > 0 && context instanceof Activity && !isAppInBackGround) {
            Activity activity = (Activity) context;
            activity.runOnUiThread(() -> {
                if (activity.isFinishing() || activity.isDestroyed() ||
                    !Tools.getBoolean(Constants.PREF_APP_RUNNING, false, appPreferences)) return;
                FrameLayout content = activity.findViewById(android.R.id.content);
                FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, gravity
                );
                params.setMargins(insetX, insetY, insetX, insetY);
                window.setAlpha(0f);
                content.addView(window, params);
                animateCard(window, durationMs, () -> content.removeView(window));
            });
            return;
        }

        Toast toast = new Toast(context);
        toast.setGravity(gravity, centered ? 0 : insetX, insetY);
        toast.setDuration(Toast.LENGTH_LONG);
        //TODO check deprecation
        toast.setView(window);
        toast.show();
    }

    static void animateCard(View card, long durationMs, Runnable remove) {
        card.animate().alpha(1f).setDuration(180).start();
        card.postDelayed(() -> card.animate().alpha(0f).setDuration(150).start(), durationMs - 150);
        card.postDelayed(remove, durationMs);
    }

    public static boolean isLiveDurationValid(int seconds) {
        return seconds == 7 || (seconds >= 5 && seconds <= 30 && seconds % 5 == 0);
    }

    private static long GetLiveToastDurationMs(AppPreferences appPreferences) {
        int durationSeconds = Tools.getInt(
            Constants.PREF_NOTIFICATION_LIVE_DURATION,
            DEFAULT_LIVE_TOAST_DURATION_SECONDS,
            appPreferences
        );
        if (!isLiveDurationValid(durationSeconds)) {
            durationSeconds = DEFAULT_LIVE_TOAST_DURATION_SECONDS;
        }
        return durationSeconds * 1000L;
    }

    public static boolean StartNotificationService(AppPreferences appPreferences) {
        return (
            getBoolean(Constants.PREF_NOTIFICATION_BACKGROUND, false, appPreferences) &&
            Tools.getString(Constants.PREF_USER_ID, null, appPreferences) != null
        );
    }

    @TargetApi(26)
    static NotificationCompat.Builder NotificationBuilder(
        String title,
        String text,
        @SuppressWarnings("SameParameterValue") String id,
        Context context
    ) {
        NotificationManager mNotifyManager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);

        if (mNotifyManager != null) {
            mNotifyManager.createNotificationChannel(new NotificationChannel(id, title, NotificationManager.IMPORTANCE_NONE));
        }

        return new NotificationCompat.Builder(context, id)
            .setContentTitle(title)
            .setContentText(text)
            .setOngoing(true)
            .setSmallIcon(R.drawable.ic_refresh)
            .setChannelId(id);
    }

    public static void ResetNotificationList(AppPreferences appPreferences, String id) {
        appPreferences.put(Constants.PREF_NOTIFICATION_WILL_END, 0);
        appPreferences.put(id + Constants.PREF_NOTIFY_OLD_STREAM_LIST, null);
        appPreferences.put(id + Constants.PREF_NOTIFY_OLD_GAME_LIST, null);
    }
}
