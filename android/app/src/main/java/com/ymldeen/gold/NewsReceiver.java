package com.ymldeen.gold;

import android.app.*;
import android.content.*;
import android.os.Build;

public class NewsReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            m.createNotificationChannel(new NotificationChannel("news", "news", 4));
            b = new Notification.Builder(c, "news");
        } else b = new Notification.Builder(c).setDefaults(Notification.DEFAULT_ALL);
        m.notify(i.getIntExtra("id", 2000), b.setSmallIcon(android.R.drawable.ic_popup_reminder)
                .setContentTitle("Gold ข่าวแรง").setContentText(i.getStringExtra("text")).setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE)).build());
    }
}
