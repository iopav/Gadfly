package com.pav.gadfly;

import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.view.Menu;
import android.view.MenuItem;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;
import androidx.preference.PreferenceManager;

public class TextEditorActivity extends AppCompatActivity {

    private EditText editTextContent;
    private Button buttonFont;
    private Button buttonTextSize;
    private Button buttonTextColor;
    private Button buttonBgColor;
    private Button buttonInsertPageBreak; // 新增：插入分页按钮
    private SeekBar seekBarImageWidth;
    private TextView textViewImageWidth;
    private Button buttonNextPagination;

    // 保存当前的样式设置
    private String currentFont = "sans";
    private int currentTextSize = 18;
    private int currentTextColor = Color.BLACK;
    private int currentBgColor = Color.WHITE;
    private int currentImageWidth = 800;

    // 分页标记
    private static final String PAGE_BREAK_MARK = "[PAGE_BREAK]";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_text_editor);

        // 初始化工具栏
        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        getSupportActionBar().setDisplayHomeAsUpEnabled(true);
        getSupportActionBar().setTitle("编辑文本");

        // 初始化视图组件
        editTextContent = findViewById(R.id.editTextContent);
        buttonFont = findViewById(R.id.buttonFont);
        buttonTextSize = findViewById(R.id.buttonTextSize);
        buttonTextColor = findViewById(R.id.buttonTextColor);
        buttonBgColor = findViewById(R.id.buttonBgColor);
        buttonInsertPageBreak = findViewById(R.id.buttonInsertPageBreak); // 新增
        seekBarImageWidth = findViewById(R.id.seekBarImageWidth);
        textViewImageWidth = findViewById(R.id.textViewImageWidth);
        buttonNextPagination = findViewById(R.id.buttonNextPagination);

        // 从设置中加载默认值
        loadSettingsDefaults();

        // 检查是否是从文件打开
        if (getIntent().getData() != null) {
            loadTextFromUri(getIntent().getData());
        }

        // 初始化图片宽度滑动条
        seekBarImageWidth.setProgress((currentImageWidth - 400) / 8); // 将宽度范围映射到滑动条范围
        textViewImageWidth.setText(currentImageWidth + "dp");

        // 设置滑动条监听器
        seekBarImageWidth.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar seekBar, int progress, boolean fromUser) {
                // 将进度转换回实际宽度值 (400-1200dp范围)
                currentImageWidth = 400 + (progress * 8);
                textViewImageWidth.setText(currentImageWidth + "dp");
            }

            @Override
            public void onStartTrackingTouch(SeekBar seekBar) {}

            @Override
            public void onStopTrackingTouch(SeekBar seekBar) {}
        });

        // 设置字体按钮监听器
        buttonFont.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                showFontSelectionDialog();
            }
        });

        // 设置文字大小按钮监听器
        buttonTextSize.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                showTextSizeDialog();
            }
        });

        // 设置文字颜色按钮监听器
        buttonTextColor.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                showColorSelectionDialog(true);
            }
        });

        // 设置背景颜色按钮监听器
        buttonBgColor.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                showColorSelectionDialog(false);
            }
        });

        // 设置插入分页按钮监听器
        buttonInsertPageBreak.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                insertPageBreak();
            }
        });

        // 设置下一步按钮监听器
        buttonNextPagination.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                String content = editTextContent.getText().toString().trim();
                if (content.isEmpty()) {
                    Toast.makeText(TextEditorActivity.this, "请先输入文本", Toast.LENGTH_SHORT).show();
                    return;
                }

                // 创建意图并传递文本内容和样式信息
                Intent intent = new Intent(TextEditorActivity.this, PaginationActivity.class);
                intent.putExtra("text_content", content);
                intent.putExtra("font", currentFont);
                intent.putExtra("text_size", currentTextSize);
                intent.putExtra("text_color", currentTextColor);
                intent.putExtra("bg_color", currentBgColor);
                intent.putExtra("image_width", currentImageWidth);
                startActivity(intent);
            }
        });
    }

    // 在光标位置插入分页标记
    private void insertPageBreak() {
        int cursorPosition = editTextContent.getSelectionStart();
        String text = editTextContent.getText().toString();

        // 在光标位置插入分页标记
        String newText = text.substring(0, cursorPosition) + PAGE_BREAK_MARK + text.substring(cursorPosition);
        editTextContent.setText(newText);

        // 将光标移到标记后面
        editTextContent.setSelection(cursorPosition + PAGE_BREAK_MARK.length());

        Toast.makeText(TextEditorActivity.this, "已在此处插入分页标记", Toast.LENGTH_SHORT).show();
    }

    // 从首选项加载默认设置
    private void loadSettingsDefaults() {
        SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(this);
        currentFont = prefs.getString("default_font", "sans");
        currentTextSize = prefs.getInt("default_text_size", 18);
        currentTextColor = Color.parseColor(prefs.getString("default_text_color", "#000000"));
        currentBgColor = Color.parseColor(prefs.getString("default_bg_color", "#FFFFFF"));
        currentImageWidth = prefs.getInt("default_image_width", 800);

        // 应用这些设置到编辑器
        applyTextStyle();
    }

    // 将当前样式应用到编辑器
    private void applyTextStyle() {
        editTextContent.setTextSize(currentTextSize);
        editTextContent.setTextColor(currentTextColor);
        editTextContent.setBackgroundColor(currentBgColor);

        // 应用字体
        switch (currentFont) {
            case "serif":
                editTextContent.setTypeface(android.graphics.Typeface.SERIF);
                break;
            case "monospace":
                editTextContent.setTypeface(android.graphics.Typeface.MONOSPACE);
                break;
            case "cursive":
                // 使用系统自带的一种类似草书的字体
                editTextContent.setTypeface(android.graphics.Typeface.create("cursive", android.graphics.Typeface.NORMAL));
                break;
            case "sans":
            default:
                editTextContent.setTypeface(android.graphics.Typeface.SANS_SERIF);
                break;
        }
    }

    // 显示字体选择对话框
    private void showFontSelectionDialog() {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setTitle("选择字体");

        final String[] fontNames = getResources().getStringArray(R.array.font_names);
        final String[] fontValues = getResources().getStringArray(R.array.font_values);

        // 找出当前字体的索引
        int selectedIndex = 0;
        for (int i = 0; i < fontValues.length; i++) {
            if (fontValues[i].equals(currentFont)) {
                selectedIndex = i;
                break;
            }
        }

        builder.setSingleChoiceItems(fontNames, selectedIndex, new DialogInterface.OnClickListener() {
            @Override
            public void onClick(DialogInterface dialog, int which) {
                currentFont = fontValues[which];
                applyTextStyle();
                dialog.dismiss();
            }
        });

        builder.setNegativeButton("取消", null);
        builder.create().show();
    }

    // 显示文字大小调整对话框
    private void showTextSizeDialog() {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setTitle("调整文字大小");

        View view = getLayoutInflater().inflate(R.layout.dialog_text_size, null);
        final SeekBar seekBar = view.findViewById(R.id.seekBarTextSize);
        final TextView textViewSize = view.findViewById(R.id.textViewSize);

        seekBar.setMax(40);  // 8-48的范围
        seekBar.setProgress(currentTextSize - 8);
        textViewSize.setText(currentTextSize + "sp");

        seekBar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar seekBar, int progress, boolean fromUser) {
                int size = progress + 8;  // 8-48的范围
                textViewSize.setText(size + "sp");
            }

            @Override
            public void onStartTrackingTouch(SeekBar seekBar) {}

            @Override
            public void onStopTrackingTouch(SeekBar seekBar) {}
        });

        builder.setView(view);

        builder.setPositiveButton("确定", new DialogInterface.OnClickListener() {
            @Override
            public void onClick(DialogInterface dialog, int which) {
                currentTextSize = seekBar.getProgress() + 8;
                applyTextStyle();
            }
        });

        builder.setNegativeButton("取消", null);
        builder.create().show();
    }

    // 显示颜色选择对话框
    private void showColorSelectionDialog(final boolean isTextColor) {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setTitle(isTextColor ? "选择文字颜色" : "选择背景颜色");

        final String[] colorNames = getResources().getStringArray(R.array.color_names);
        final String[] colorValues = getResources().getStringArray(R.array.color_values);

        // 找出当前颜色的索引
        int selectedIndex = 0;
        int currentColor = isTextColor ? currentTextColor : currentBgColor;
        String hexColor = String.format("#%06X", (0xFFFFFF & currentColor));

        for (int i = 0; i < colorValues.length; i++) {
            if (colorValues[i].equalsIgnoreCase(hexColor)) {
                selectedIndex = i;
                break;
            }
        }

        builder.setSingleChoiceItems(colorNames, selectedIndex, new DialogInterface.OnClickListener() {
            @Override
            public void onClick(DialogInterface dialog, int which) {
                int selectedColor = Color.parseColor(colorValues[which]);
                if (isTextColor) {
                    currentTextColor = selectedColor;
                } else {
                    currentBgColor = selectedColor;
                }
                applyTextStyle();
                dialog.dismiss();
            }
        });

        builder.setNegativeButton("取消", null);
        builder.create().show();
    }

    // 从URI加载文本内容
    private void loadTextFromUri(android.net.Uri uri) {
        try {
            java.io.InputStream inputStream = getContentResolver().openInputStream(uri);
            java.io.BufferedReader reader = new java.io.BufferedReader(
                    new java.io.InputStreamReader(inputStream));
            StringBuilder stringBuilder = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                stringBuilder.append(line).append("\n");
            }
            inputStream.close();

            editTextContent.setText(stringBuilder.toString());
        } catch (java.io.IOException e) {
            Toast.makeText(this, "无法读取文件: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    public boolean onCreateOptionsMenu(Menu menu) {
        getMenuInflater().inflate(R.menu.menu_text_editor, menu);
        return true;
    }

    @Override
    public boolean onOptionsItemSelected(MenuItem item) {
        int id = item.getItemId();

        if (id == android.R.id.home) {
            onBackPressed();
            return true;
        }

        return super.onOptionsItemSelected(item);
    }

    @Override
    public void onBackPressed() {
        // 如果有未保存的内容，提示用户
        if (!editTextContent.getText().toString().trim().isEmpty()) {
            new AlertDialog.Builder(this)
                    .setTitle("退出编辑")
                    .setMessage("有未完成的内容，确定要退出吗？")
                    .setPositiveButton("确定", new DialogInterface.OnClickListener() {
                        @Override
                        public void onClick(DialogInterface dialog, int which) {
                            TextEditorActivity.super.onBackPressed();
                        }
                    })
                    .setNegativeButton("取消", null)
                    .show();
        } else {
            super.onBackPressed();
        }
    }
}