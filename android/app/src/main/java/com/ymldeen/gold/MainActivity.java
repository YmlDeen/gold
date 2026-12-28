package com.ymldeen.gold;

import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import android.widget.FrameLayout;
import com.chaquo.python.Python;
import com.chaquo.python.android.AndroidPlatform;
import java.io.*;

public class MainActivity extends Activity {
    private WebView web;
    private View full;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        try {
            new File(getFilesDir(), "static").mkdirs();
            for (String name : getAssets().list("static")) copy("static/" + name);
            copy("klinecharts.js");
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
        if (!Python.isStarted()) Python.start(new AndroidPlatform(this));
        Python.getInstance().getModule("boot").callAttr("start", getFilesDir().getAbsolutePath());

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient());
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface
            public void sync(String list, float offset) {
                getSharedPreferences("alerts", 0).edit().putString("list", list).putFloat("offset", offset).apply();
            }
        }, "GoldApp");
        if (android.os.Build.VERSION.SDK_INT >= 33)
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 1);
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                full = view;
                ((FrameLayout) getWindow().getDecorView()).addView(view, new FrameLayout.LayoutParams(-1, -1));
                view.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
            }

            @Override
            public void onHideCustomView() {
                if (full == null) return;
                ((FrameLayout) getWindow().getDecorView()).removeView(full);
                full = null;
                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
            }
        });
        setContentView(web);
        web.loadUrl("http://127.0.0.1:8765/");
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
        web.pauseTimers();
        if (!"[]".equals(getSharedPreferences("alerts", 0).getString("list", "[]"))) {
            android.content.Intent i = new android.content.Intent(this, AlertService.class);
            if (android.os.Build.VERSION.SDK_INT >= 26) startForegroundService(i);
            else startService(i);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        stopService(new android.content.Intent(this, AlertService.class));
        web.resumeTimers();
        web.onResume();
        android.content.SharedPreferences p = getSharedPreferences("alerts", 0);
        String fired = p.getString("fired", "[]");
        if (!fired.equals("[]")) {
            web.evaluateJavascript("window.goldFired&&goldFired(" + fired + ")", null);
            p.edit().remove("fired").apply();
        }
    }

    @Override
    public void onBackPressed() {
        if (full != null) web.evaluateJavascript("document.exitFullscreen()", null);
        else super.onBackPressed();
    }

    private void copy(String path) throws IOException {
        try (InputStream in = getAssets().open(path);
             OutputStream out = new FileOutputStream(new File(getFilesDir(), path))) {
            byte[] buf = new byte[8192];
            for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
        }
    }
}
