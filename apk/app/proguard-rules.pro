# Modified for STTV Expressive by Paowee on 2026-12-20.
# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile

# Keep class and method names (disable obfuscation)
-dontobfuscate

# Gson uses generic type information stored in a class file when working with
# fields. Proguard removes such information by default, keep it.
-keepattributes Signature

# This is also needed for R8 in compat mode since multiple
# optimizations will remove the generic signature such as class
# merging and argument removal. See:
# https://r8.googlesource.com/r8/+/refs/heads/main/compatibility-faq.md#troubleshooting-gson-gson
-keep class com.google.gson.reflect.TypeToken { *; }
-keep class * extends com.google.gson.reflect.TypeToken

# Optional. For using GSON @Expose annotation
-keepattributes AnnotationDefault,RuntimeVisibleAnnotations

#Crashlytics
-keepattributes SourceFile,LineNumberTable        # Keep file names and line numbers.
-keep public class * extends java.lang.Exception  # Optional: Keep custom exceptions.

-keepattributes InnerClasses
-keep class bms.rifuni.twitch.expressive.Tools**
-keepclassmembers class bms.rifuni.twitch.expressive.Tools** {
    *;
}

-keep class bms.rifuni.twitch.expressive.PlayerActivity**
-keepclassmembers class bms.rifuni.twitch.expressive.PlayerActivity** {
    *;
}

-keep class bms.rifuni.twitch.expressive.BlackListMediaCodecSelector**
-keepclassmembers class bms.rifuni.twitch.expressive.BlackListMediaCodecSelector** {
    *;
}

-keep class bms.rifuni.twitch.expressive.Constants**
-keepclassmembers class bms.rifuni.twitch.expressive.Constants** {
    *;
}

-keep class bms.rifuni.twitch.expressive.DataSource.mDefaultHttpDataSourceFactory**
-keepclassmembers class bms.rifuni.twitch.expressive.DataSource.mDefaultHttpDataSourceFactory** {
    *;
}

-keep class bms.rifuni.twitch.expressive.DataSource.mDefaultHttpDataSource**
-keepclassmembers class bms.rifuni.twitch.expressive.DataSource.mDefaultHttpDataSource** {
    *;
}

-keep class bms.rifuni.twitch.expressive.BootBroadcastReceiver**
-keepclassmembers class bms.rifuni.twitch.expressive.BootBroadcastReceiver** {
    *;
}

-keep class bms.rifuni.twitch.expressive.notification.NotificationService**
-keepclassmembers class bms.rifuni.twitch.expressive.notification.NotificationService** {
    *;
}

-keep class bms.rifuni.twitch.expressive.notification.NotificationUtils**
-keepclassmembers class bms.rifuni.twitch.expressive.notification.NotificationUtils** {
    *;
}

-keep class bms.rifuni.twitch.expressive.notification.ScreenReceiver**
-keepclassmembers class bms.rifuni.twitch.expressive.notification.ScreenReceiver** {
    *;
}

-keep class bms.rifuni.twitch.expressive.channels.ChannelsUtils**
-keepclassmembers class bms.rifuni.twitch.expressive.channels.ChannelsUtils** {
    *;
}

-keep class bms.rifuni.twitch.expressive.channels.SyncChannelJobService**
-keepclassmembers class bms.rifuni.twitch.expressive.channels.SyncChannelJobService** {
    *;
}
