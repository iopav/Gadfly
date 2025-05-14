package com.pav.gadfly;

import android.Manifest;
import android.app.AlertDialog;
import android.app.ProgressDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.os.AsyncTask;
import android.os.Bundle;
import android.os.Environment;
import android.text.InputType;
import android.view.Gravity;
import android.view.Menu;
import android.view.MenuItem;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.Locale;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;


public class PaginationActivity extends AppCompatActivity implements PagePreviewAdapter.PageActionListener {

    private RecyclerView recyclerViewPages;
    private Button buttonBackToEdit;
    private Button buttonSaveImages;
    private Button buttonEditPage; // 新增：编辑当前页面

    private String textContent;
    private String fontName;
    private int textSize;
    private int textColor;
    private int bgColor;
    private int imageWidth;

    private List<TextPage> textPages = new ArrayList<>();
    private PagePreviewAdapter adapter;

    // 分页标记
    private static final String PAGE_BREAK_MARK = "[PAGE_BREAK]";

    private static final int PERMISSION_REQUEST_STORAGE = 1001;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_pagination);

        // 初始化工具栏
        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        getSupportActionBar().setDisplayHomeAsUpEnabled(true);
        getSupportActionBar().setTitle("预览与保存");

        // 初始化视图
        recyclerViewPages = findViewById(R.id.recyclerViewPages);
        buttonBackToEdit = findViewById(R.id.buttonBackToEdit);
        buttonSaveImages = findViewById(R.id.buttonSaveImages);
        buttonEditPage = findViewById(R.id.buttonEditPage); // 新增

        // 获取从TextEditorActivity传来的数据
        Intent intent = getIntent();
        if (intent != null) {
            textContent = intent.getStringExtra("text_content");
            fontName = intent.getStringExtra("font");
            textSize = intent.getIntExtra("text_size", 18);
            textColor = intent.getIntExtra("text_color", Color.BLACK);
            bgColor = intent.getIntExtra("bg_color", Color.WHITE);
            imageWidth = intent.getIntExtra("image_width", 800);
        }

        // 设置RecyclerView
        recyclerViewPages.setLayoutManager(new LinearLayoutManager(this));

        // 根据分页标记拆分文本
        List<String> pageTexts = splitTextByPageBreaks(textContent);

        // 初始化页面数据和预览
        for (int i = 0; i < pageTexts.size(); i++) {
            String pageText = pageTexts.get(i);

            // 生成预览
            Bitmap preview = renderTextToBitmap(pageText);

            // 创建TextPage对象
            TextPage page = new TextPage(i, i);
            page.setPreviewBitmap(preview);
            page.setContent(pageText);

            textPages.add(page);
        }

        // 设置适配器
        adapter = new PagePreviewAdapter(this, textPages, this);
        recyclerViewPages.setAdapter(adapter);

        // 设置返回编辑按钮的点击事件
        buttonBackToEdit.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                onBackPressed();
            }
        });

        // 设置保存图片按钮的点击事件
        buttonSaveImages.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (checkStoragePermission()) {
                    saveImagesToStorage();
                } else {
                    requestStoragePermission();
                }
            }
        });

        // 设置编辑页面按钮的点击事件
        buttonEditPage.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                int selectedPosition = adapter.getSelectedPosition();
                if (selectedPosition != -1) {
                    TextPage selectedPage = textPages.get(selectedPosition);
                    showEditPageDialog(selectedPosition, selectedPage.getContent());
                } else {
                    Toast.makeText(PaginationActivity.this, "请先选择一个页面", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    // 根据分页标记分割文本
    private List<String> splitTextByPageBreaks(String text) {
        String[] pages = text.split("\\[PAGE_BREAK\\]");
        return Arrays.asList(pages);
    }

    // 显示编辑页面对话框
    private void showEditPageDialog(final int position, String content) {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setTitle("编辑页面内容");

        // 设置一个EditText供用户编辑
        final EditText input = new EditText(this);
        input.setText(content);
        input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE);
        input.setMinLines(5);
        input.setMaxLines(15);
        input.setGravity(Gravity.TOP | Gravity.START);
        builder.setView(input);

        builder.setPositiveButton("保存", new DialogInterface.OnClickListener() {
            @Override
            public void onClick(DialogInterface dialog, int which) {
                String newContent = input.getText().toString();
                TextPage page = textPages.get(position);
                page.setContent(newContent);

                // 重新生成预览
                Bitmap preview = renderTextToBitmap(newContent);
                page.setPreviewBitmap(preview);

                adapter.notifyItemChanged(position);
            }
        });

        builder.setNegativeButton("取消", null);
        builder.show();
    }

    // 将文本渲染为位图
    private Bitmap renderTextToBitmap(String text) {
        // 准备画笔
        Paint textPaint = new Paint();
        textPaint.setColor(textColor);
        textPaint.setTextSize(textSize * getResources().getDisplayMetrics().density);
        textPaint.setAntiAlias(true);

        // 设置字体
        switch (fontName) {
            case "serif":
                textPaint.setTypeface(Typeface.SERIF);
                break;
            case "monospace":
                textPaint.setTypeface(Typeface.MONOSPACE);
                break;
            case "cursive":
                textPaint.setTypeface(Typeface.create("cursive", Typeface.NORMAL));
                break;
            case "sans":
            default:
                textPaint.setTypeface(Typeface.SANS_SERIF);
                break;
        }

        // 测量文本尺寸
        int padding = 50;  // 图像边距
        int imageWidthPixels = imageWidth;

        // 计算文本需要的高度
        int textWidth = imageWidthPixels - (padding * 2);
        int lineHeight = (int) (textPaint.getTextSize() * 1.5);

        // 文本分行
        List<String> lines = new ArrayList<>();
        String[] paragraphs = text.split("\n");

        for (String paragraph : paragraphs) {
            // 如果是空段落，添加一个空行
            if (paragraph.isEmpty()) {
                lines.add("");
                continue;
            }

            String[] words = paragraph.split("\\s");
            StringBuilder currentLine = new StringBuilder();

            for (String word : words) {
                if (currentLine.length() > 0) {
                    String lineWithWord = currentLine + " " + word;
                    float lineWidth = textPaint.measureText(lineWithWord);

                    if (lineWidth <= textWidth) {
                        currentLine.append(" ").append(word);
                    } else {
                        lines.add(currentLine.toString());
                        currentLine = new StringBuilder(word);
                    }
                } else {
                    currentLine.append(word);
                }
            }

            // 添加最后一行
            if (currentLine.length() > 0) {
                lines.add(currentLine.toString());
            }
        }

        // 创建位图
        int imageHeight = Math.max(200, (lines.size() * lineHeight) + (padding * 2));
        Bitmap bitmap = Bitmap.createBitmap(imageWidthPixels, imageHeight, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);

        // 填充背景
        canvas.drawColor(bgColor);

        // 绘制文本
        int y = padding + lineHeight;
        for (String line : lines) {
            canvas.drawText(line, padding, y, textPaint);
            y += lineHeight;
        }

        return bitmap;
    }

    // 保存图片到存储
    private void saveImagesToStorage() {
        // 创建一个对话框让用户输入文件名前缀
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setTitle("保存图片");
        builder.setMessage("请输入文件名前缀(可选)：");

        // 设置输入框
        final EditText input = new EditText(this);
        input.setHint("例如：我的文档");
        builder.setView(input);

        // 设置按钮
        builder.setPositiveButton("确定", new DialogInterface.OnClickListener() {
            @Override
            public void onClick(DialogInterface dialog, int which) {
                String prefix = input.getText().toString().trim();
                // 如果用户没有输入，使用默认前缀
                if (prefix.isEmpty()) {
                    prefix = "doc";
                }
                new SaveImagesTask(prefix).execute();
            }
        });
        builder.setNegativeButton("取消", null);

        builder.show();
    }

    // 异步任务保存图片
    private class SaveImagesTask extends AsyncTask<Void, Integer, Boolean> {
        private ProgressDialog progressDialog;
        private List<Uri> savedImageUris = new ArrayList<>();
        private String fileNamePrefix;
        private String timestamp;

        public SaveImagesTask(String prefix) {
            this.fileNamePrefix = prefix;
            this.timestamp = new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.getDefault()).format(new Date());
        }

        @Override
        protected void onPreExecute() {
            progressDialog = new ProgressDialog(PaginationActivity.this);
            progressDialog.setTitle("保存图片");
            progressDialog.setMessage("正在处理...");
            progressDialog.setProgressStyle(ProgressDialog.STYLE_HORIZONTAL);
            progressDialog.setMax(textPages.size());
            progressDialog.setCancelable(false);
            progressDialog.show();
        }

        @Override
        protected Boolean doInBackground(Void... voids) {
            try {
                for (int i = 0; i < textPages.size(); i++) {
                    TextPage page = textPages.get(i);

                    // 使用页面内容直接渲染图像
                    Bitmap bitmap = renderTextToBitmap(page.getContent());

                    if (bitmap != null) {
                        // 使用 MediaStore API 保存图片
                        String fileName = fileNamePrefix + "_" + timestamp + "_" + (i + 1) + ".png";
                        Uri imageUri = saveImageToMediaStore(bitmap, fileName);

                        if (imageUri != null) {
                            savedImageUris.add(imageUri);
                            publishProgress(i + 1);
                        }
                    }
                }

                // 同时保存原始文本到应用专属目录
                String textFileName = fileNamePrefix + "_" + timestamp + "_text.txt";
                saveTextToAppDirectory(textContent, textFileName);

                return true;
            } catch (Exception e) {
                e.printStackTrace();
                return false;
            }
        }
        /**
         * 使用 MediaStore API 保存图片到系统相册的 Gadfly 文件夹
         */
        private Uri saveImageToMediaStore(Bitmap bitmap, String fileName) {
            ContentResolver resolver = getContentResolver();
            ContentValues contentValues = new ContentValues();
            contentValues.put(MediaStore.MediaColumns.DISPLAY_NAME, fileName);
            contentValues.put(MediaStore.MediaColumns.MIME_TYPE, "image/png");

            // 对于 Android 10 及以上版本，使用相对路径
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                contentValues.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Gadfly");
                contentValues.put(MediaStore.Images.Media.IS_PENDING, 1);
            }

            Uri imageUri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, contentValues);

            try {
                if (imageUri != null) {
                    OutputStream outputStream = resolver.openOutputStream(imageUri);
                    if (outputStream != null) {
                        bitmap.compress(Bitmap.CompressFormat.PNG, 100, outputStream);
                        outputStream.close();

                        // 对于 Android 10 及以上版本，完成后更新 IS_PENDING 标志
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                            contentValues.clear();
                            contentValues.put(MediaStore.Images.Media.IS_PENDING, 0);
                            resolver.update(imageUri, contentValues, null, null);
                        }

                        return imageUri;
                    }
                }
                return null;
            } catch (Exception e) {
                // 如果出错，尝试删除部分写入的文件
                if (imageUri != null) {
                    resolver.delete(imageUri, null, null);
                }
                e.printStackTrace();
                return null;
            }
        }

        /**
         * 保存文本到应用专属目录
         */
        private String saveTextToAppDirectory(String text, String fileName) {
            try {
                File textDir = new File(getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS), "Gadfly");
                if (!textDir.exists()) {
                    textDir.mkdirs();
                }

                File textFile = new File(textDir, fileName);
                FileOutputStream fos = new FileOutputStream(textFile);
                fos.write(text.getBytes());
                fos.flush();
                fos.close();

                return textFile.getAbsolutePath();
            } catch (Exception e) {
                e.printStackTrace();
                return null;
            }
        }
        @Override
        protected void onProgressUpdate(Integer... values) {
            progressDialog.setProgress(values[0]);
        }

        @Override
        protected void onPostExecute(Boolean result) {
            progressDialog.dismiss();

            if (result) {
                AlertDialog.Builder builder = new AlertDialog.Builder(PaginationActivity.this);
                builder.setTitle("保存成功");
                builder.setMessage("已将 " + savedImageUris.size() + " 张图片保存至相册的 Gadfly 文件夹下。" +
                        "\n\n文本副本已保存在应用数据目录中。");
                builder.setPositiveButton("确定", new DialogInterface.OnClickListener() {
                    @Override
                    public void onClick(DialogInterface dialog, int which) {
                        dialog.dismiss();
                    }
                });
                builder.show();
            } else {
                Toast.makeText(PaginationActivity.this, "保存失败，请重试", Toast.LENGTH_SHORT).show();
            }
        }
    }

    // 检查存储权限
    private boolean checkStoragePermission() {
        return ContextCompat.checkSelfPermission(this, Manifest.permission.WRITE_EXTERNAL_STORAGE)
                == PackageManager.PERMISSION_GRANTED;
    }

    // 请求存储权限
    private void requestStoragePermission() {
        ActivityCompat.requestPermissions(this,
                new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE},
                PERMISSION_REQUEST_STORAGE);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == PERMISSION_REQUEST_STORAGE) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                saveImagesToStorage();
            } else {
                Toast.makeText(this, "需要存储权限才能保存图片", Toast.LENGTH_SHORT).show();
            }
        }
    }

    // 页面操作接口实现
    @Override
    public void onDeleteBreak(int position) {
        if (position > 0 && position < textPages.size()) {
            AlertDialog.Builder builder = new AlertDialog.Builder(this);
            builder.setTitle("合并页面");
            builder.setMessage("确定要将此页面与上一页面合并吗？");
            builder.setPositiveButton("确定", new DialogInterface.OnClickListener() {
                @Override
                public void onClick(DialogInterface dialog, int which) {
                    // 合并页面内容
                    TextPage prevPage = textPages.get(position - 1);
                    TextPage currentPage = textPages.get(position);

                    String newContent = prevPage.getContent() + "\n" + currentPage.getContent();
                    prevPage.setContent(newContent);

                    // 重新生成预览
                    Bitmap preview = renderTextToBitmap(newContent);
                    prevPage.setPreviewBitmap(preview);

                    // 删除当前页面
                    textPages.remove(position);
                    adapter.notifyDataSetChanged();
                }
            });
            builder.setNegativeButton("取消", null);
            builder.show();
        }
    }

    @Override
    public void onMoveUp(int position) {
        if (position > 0) {
            // 交换页面位置
            TextPage page = textPages.remove(position);
            textPages.add(position - 1, page);
            adapter.notifyDataSetChanged();
            recyclerViewPages.scrollToPosition(position - 1);
            adapter.setSelectedPosition(position - 1);
        }
    }

    @Override
    public void onMoveDown(int position) {
        if (position < textPages.size() - 1) {
            // 交换页面位置
            TextPage page = textPages.remove(position);
            textPages.add(position + 1, page);
            adapter.notifyDataSetChanged();
            recyclerViewPages.scrollToPosition(position + 1);
            adapter.setSelectedPosition(position + 1);
        }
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
}