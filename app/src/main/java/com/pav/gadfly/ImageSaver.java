package com.pav.gadfly;

import android.content.Context;
import android.graphics.Bitmap;
import android.os.Environment;

import java.io.File;
import java.io.FileOutputStream;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/**
 * 处理图像保存的工具类
 */
public class ImageSaver {

    private Context context;
    private String folderName = "Gadfly";

    /**
     * 构造函数
     */
    public ImageSaver(Context context) {
        this.context = context;
    }

    /**
     * 设置保存文件夹名称
     */
    public ImageSaver setFolderName(String folderName) {
        this.folderName = folderName;
        return this;
    }

    /**
     * 保存单个位图到文件
     * @param bitmap 要保存的位图
     * @param fileName 文件名
     * @return 保存的文件路径，失败则返回null
     */
    public String saveBitmap(Bitmap bitmap, String fileName) {
        try {
            // 创建保存目录
            File storageDir = getStorageDir();
            if (!storageDir.exists()) {
                if (!storageDir.mkdirs()) {
                    return null;
                }
            }

            // 创建文件
            File imageFile = new File(storageDir, fileName);

            // 保存位图
            FileOutputStream fos = new FileOutputStream(imageFile);
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, fos);
            fos.flush();
            fos.close();

            return imageFile.getAbsolutePath();
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    /**
     * 批量保存位图到文件
     * @param bitmaps 要保存的位图列表
     * @param fileNamePrefix 文件名前缀
     * @return 保存的文件路径列表
     */
    public List<String> saveBitmaps(List<Bitmap> bitmaps, String fileNamePrefix) {
        List<String> filePaths = new ArrayList<>();

        try {
            // 创建保存目录
            File storageDir = getStorageDir();
            if (!storageDir.exists()) {
                if (!storageDir.mkdirs()) {
                    return filePaths;
                }
            }

            // 保存每一个位图
            for (int i = 0; i < bitmaps.size(); i++) {
                Bitmap bitmap = bitmaps.get(i);
                String fileName = fileNamePrefix + "_" + (i + 1) + ".png";
                File imageFile = new File(storageDir, fileName);

                FileOutputStream fos = new FileOutputStream(imageFile);
                bitmap.compress(Bitmap.CompressFormat.PNG, 100, fos);
                fos.flush();
                fos.close();

                filePaths.add(imageFile.getAbsolutePath());
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return filePaths;
    }

    /**
     * 保存文本文件
     * @param text 要保存的文本
     * @param fileName 文件名
     * @return 保存的文件路径，失败则返回null
     */
    public String saveTextFile(String text, String fileName) {
        try {
            // 创建保存目录
            File storageDir = getStorageDir();
            if (!storageDir.exists()) {
                if (!storageDir.mkdirs()) {
                    return null;
                }
            }

            // 创建文件
            File textFile = new File(storageDir, fileName);

            // 保存文本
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

    /**
     * 获取存储目录
     */
    private File getStorageDir() {
        // 使用固定的文件夹，不添加时间戳
        String path = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES).getPath() +
                "/" + folderName;
        return new File(path);
    }

    /**
     * 检查存储空间是否可用
     */
    public boolean isExternalStorageWritable() {
        String state = Environment.getExternalStorageState();
        return Environment.MEDIA_MOUNTED.equals(state);
    }
}