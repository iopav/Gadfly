package com.pav.gadfly;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Typeface;

import java.util.ArrayList;
import java.util.List;

/**
 * 用于将文本渲染成位图的工具类
 */
public class TextRenderer {

    // 默认值
    private Context context;
    private int textColor = Color.BLACK;
    private int backgroundColor = Color.WHITE;
    private int textSize = 18;
    private String fontName = "sans";
    private int imageWidth = 800;
    private int padding = 50;

    /**
     * 构造函数
     */
    public TextRenderer(Context context) {
        this.context = context;
    }

    /**
     * 设置文本颜色
     */
    public TextRenderer setTextColor(int textColor) {
        this.textColor = textColor;
        return this;
    }

    /**
     * 设置背景颜色
     */
    public TextRenderer setBackgroundColor(int backgroundColor) {
        this.backgroundColor = backgroundColor;
        return this;
    }

    /**
     * 设置文本大小
     */
    public TextRenderer setTextSize(int textSize) {
        this.textSize = textSize;
        return this;
    }

    /**
     * 设置字体
     */
    public TextRenderer setFontName(String fontName) {
        this.fontName = fontName;
        return this;
    }

    /**
     * 设置图像宽度
     */
    public TextRenderer setImageWidth(int imageWidth) {
        this.imageWidth = imageWidth;
        return this;
    }

    /**
     * 设置内边距
     */
    public TextRenderer setPadding(int padding) {
        this.padding = padding;
        return this;
    }

    /**
     * 将文本渲染为位图
     */
    public Bitmap renderText(String text) {
        if (text == null || text.isEmpty()) {
            return createEmptyBitmap();
        }

        // 创建画笔
        Paint textPaint = createTextPaint();

        // 计算行高和文本宽度
        int textWidth = imageWidth - (padding * 2);
        int lineHeight = (int) (textPaint.getTextSize() * 1.5);

        // 将文本分割成行
        List<String> lines = splitTextIntoLines(text, textPaint, textWidth);

        // 创建位图
        int imageHeight = Math.max(200, (lines.size() * lineHeight) + (padding * 2));
        Bitmap bitmap = Bitmap.createBitmap(imageWidth, imageHeight, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);

        // 绘制背景
        canvas.drawColor(backgroundColor);

        // 绘制文本
        int y = padding + lineHeight;
        for (String line : lines) {
            canvas.drawText(line, padding, y, textPaint);
            y += lineHeight;
        }

        return bitmap;
    }

    /**
     * 创建空白位图（当文本为空时使用）
     */
    private Bitmap createEmptyBitmap() {
        Bitmap bitmap = Bitmap.createBitmap(imageWidth, 200, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        canvas.drawColor(backgroundColor);
        return bitmap;
    }

    /**
     * 创建文本画笔
     */
    private Paint createTextPaint() {
        Paint paint = new Paint();
        paint.setColor(textColor);
        paint.setTextSize(textSize * context.getResources().getDisplayMetrics().density);
        paint.setAntiAlias(true);

        // 设置字体
        switch (fontName) {
            case "serif":
                paint.setTypeface(Typeface.SERIF);
                break;
            case "monospace":
                paint.setTypeface(Typeface.MONOSPACE);
                break;
            case "cursive":
                paint.setTypeface(Typeface.create("cursive", Typeface.NORMAL));
                break;
            case "sans":
            default:
                paint.setTypeface(Typeface.SANS_SERIF);
                break;
        }

        return paint;
    }

    /**
     * 将文本分割成适合指定宽度的行
     */
    private List<String> splitTextIntoLines(String text, Paint paint, int maxWidth) {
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
                    float lineWidth = paint.measureText(lineWithWord);

                    if (lineWidth <= maxWidth) {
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

        return lines;
    }
}