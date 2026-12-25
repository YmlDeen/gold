package com.ymldeen.gold;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import com.chaquo.python.Python;
import com.chaquo.python.android.AndroidPlatform;
import java.io.*;

public class MainActivity extends Activity {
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

        WebView web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient());
        setContentView(web);
        web.loadUrl("http://127.0.0.1:8765/");
    }

    private void copy(String path) throws IOException {
        try (InputStream in = getAssets().open(path);
             OutputStream out = new FileOutputStream(new File(getFilesDir(), path))) {
            byte[] buf = new byte[8192];
            for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
        }
    }
}
