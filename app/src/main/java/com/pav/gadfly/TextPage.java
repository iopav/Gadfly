package com.pav.gadfly;

import android.graphics.Bitmap;

/**
 * 表示一个文本页面的模型类
 */
public class TextPage {
    private int startPosition;  // 在原始文本中的起始位置
    private int endPosition;    // 在原始文本中的结束位置
    private Bitmap previewBitmap;  // 页面预览图像
    private String content;     // 页面内容

    /**
     * 构造函数 - 指定开始和结束位置
     */
    public TextPage(int startPosition, int endPosition) {
        this.startPosition = startPosition;
        this.endPosition = endPosition;
    }

    /**
     * 构造函数 - 指定开始位置和完整文本
     * 初始时将结束位置设为文本的最后
     */
    public TextPage(int startPosition, String fullText) {
        this.startPosition = startPosition;
        this.endPosition = fullText.length() - 1;
    }

    /**
     * 获取起始位置
     */
    public int getStartPosition() {
        return startPosition;
    }

    /**
     * 设置起始位置
     */
    public void setStartPosition(int startPosition) {
        this.startPosition = startPosition;
    }

    /**
     * 获取结束位置
     */
    public int getEndPosition() {
        return endPosition;
    }

    /**
     * 设置结束位置
     */
    public void setEndPosition(int endPosition) {
        this.endPosition = endPosition;
    }

    /**
     * 获取预览位图
     */
    public Bitmap getPreviewBitmap() {
        return previewBitmap;
    }

    /**
     * 设置预览位图
     */
    public void setPreviewBitmap(Bitmap previewBitmap) {
        this.previewBitmap = previewBitmap;
    }

    /**
     * 获取页面内容
     */
    public String getContent() {
        return content;
    }

    /**
     * 设置页面内容
     */
    public void setContent(String content) {
        this.content = content;
    }
}