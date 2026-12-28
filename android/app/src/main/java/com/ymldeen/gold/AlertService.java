package com.ymldeen.gold;

import android.app.*;
import android.content.*;
import android.os.*;
import java.io.*;
import java.net.*;
import org.json.*;

public class AlertService extends Service {
    private volatile boolean run;
    private Thread loop;
    private PowerManager.WakeLock lock;

    private Notification note(String channel, String text, int level) {
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel(channel, channel, level));
            b = new Notification.Builder(this, channel);
        } else b = new Notification.Builder(this).setDefaults(Notification.DEFAULT_ALL);
        return b.setSmallIcon(android.R.drawable.ic_popup_reminder).setContentTitle("Gold").setContentText(text).setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE)).build();
    }

    @Override
    public int onStartCommand(Intent i, int flags, int id) {
        startForeground(1, note("watch", "กำลังเฝ้าราคา", 2));
        if (!run) {
            run = true;
            lock = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "gold:alert");
            lock.acquire();
            loop = new Thread(this::watch);
            loop.start();
        }
        return START_STICKY;
    }

    private void watch() {
        SharedPreferences pref = getSharedPreferences("alerts", 0);
        while (run) {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL("https://api.gold-api.com/price/XAU").openConnection();
                c.setConnectTimeout(10000);
                c.setReadTimeout(10000);
                double now;
                try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream()))) {
                    now = new JSONObject(r.readLine()).getDouble("price") + pref.getFloat("offset", 0);
                }
                JSONArray all = new JSONArray(pref.getString("list", "[]")), keep = new JSONArray(), fired = new JSONArray(pref.getString("fired", "[]"));
                for (int n = 0; n < all.length(); n++) {
                    JSONObject a = all.getJSONObject(n);
                    double p = a.getDouble("p");
                    if (a.isNull("up")) a.put("up", p > now);
                    if (a.getBoolean("up") ? now >= p : now <= p) {
                        fired.put(p);
                        getSystemService(NotificationManager.class).notify((int) (p * 100), note("price", String.format("ถึงราคา %.2f (ตอนนี้ %.2f)", p, now), 4));
                    } else keep.put(a);
                }
                if (!run) return;
                pref.edit().putString("list", keep.toString()).putString("fired", fired.toString()).apply();
                if (keep.length() == 0) stopSelf();
            } catch (Exception e) {
                android.util.Log.w("gold", e);
            }
            try { Thread.sleep(30000); } catch (InterruptedException e) { return; }
        }
    }

    @Override
    public void onDestroy() {
        run = false;
        if (loop != null) loop.interrupt();
        if (lock != null && lock.isHeld()) lock.release();
    }

    @Override
    public IBinder onBind(Intent i) { return null; }
}
