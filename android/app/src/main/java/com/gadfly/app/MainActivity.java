package com.gadfly.app;

import android.os.Build;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onStart() {
        super.onStart();
        // 获取 WebView 实例并启用网络相关功能
        getBridge().getWebView().post(() -> {
            WebView webView = getBridge().getWebView();
            WebSettings settings = webView.getSettings();
            
            // 启用 JavaScript
            settings.setJavaScriptEnabled(true);
            
            // 启用混合内容（混合 HTTP 和 HTTPS）
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
            }
            
            // 启用 DOM 存储用于字体缓存
            settings.setDomStorageEnabled(true);
            
            // 启用数据库
            settings.setDatabaseEnabled(true);
            
            // 启用外部字体加载
            settings.setDefaultTextEncodingName("UTF-8");
            
            // 优化字体渲染
            settings.setTextZoom(100);
        });
    }
}
