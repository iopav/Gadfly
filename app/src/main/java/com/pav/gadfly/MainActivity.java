package com.pav.gadfly;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;

import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity {

    private Button buttonNewDocument;
    private Button buttonOpenDocument;
    private Button buttonSettings;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        // 初始化视图组件
        buttonNewDocument = findViewById(R.id.buttonNewDocument);
        buttonOpenDocument = findViewById(R.id.buttonOpenDocument);
        buttonSettings = findViewById(R.id.buttonSettings);

        // 设置点击事件监听器
        buttonNewDocument.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                // 启动文本编辑器活动
                Intent intent = new Intent(MainActivity.this, TextEditorActivity.class);
                startActivity(intent);
            }
        });

        buttonOpenDocument.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                // 实现文件选择逻辑，可以使用系统的文件选择器或自定义文件浏览器
                // 这里简单演示使用系统的文件选择器
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("text/*");
                startActivityForResult(intent, REQUEST_CODE_OPEN_DOCUMENT);
            }
        });

        buttonSettings.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                // 启动设置活动
                Intent intent = new Intent(MainActivity.this, SettingsActivity.class);
                startActivity(intent);
            }
        });
    }

    private static final int REQUEST_CODE_OPEN_DOCUMENT = 1;

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode == REQUEST_CODE_OPEN_DOCUMENT && resultCode == RESULT_OK) {
            if (data != null) {
                // 获取选择的文件URI
                Intent intent = new Intent(MainActivity.this, TextEditorActivity.class);
                intent.setData(data.getData());
                startActivity(intent);
            }
        }
    }
}