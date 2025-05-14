package com.pav.gadfly;

import android.content.Context;
import android.content.SharedPreferences;

import androidx.preference.PreferenceManager;

/**
 * 管理应用首选项的工具类
 */
public class PreferencesManager {

    private Context context;
    private SharedPreferences preferences;

    // 默认值
    public static final String DEFAULT_FONT = "sans";
    public static final int DEFAULT_TEXT_SIZE = 18;
    public static final String DEFAULT_TEXT_COLOR = "#000000";
    public static final String DEFAULT_BG_COLOR = "#FFFFFF";
    public static final int DEFAULT_IMAGE_WIDTH = 800;

    /**
     * 构造函数
     */
    public PreferencesManager(Context context) {
        this.context = context;
        this.preferences = PreferenceManager.getDefaultSharedPreferences(context);
    }

    /**
     * 获取默认字体
     */
    public String getDefaultFont() {
        return preferences.getString("default_font", DEFAULT_FONT);
    }

    /**
     * 设置默认字体
     */
    public void setDefaultFont(String font) {
        preferences.edit().putString("default_font", font).apply();
    }

    /**
     * 获取默认文本大小
     */
    public int getDefaultTextSize() {
        return preferences.getInt("default_text_size", DEFAULT_TEXT_SIZE);
    }

    /**
     * 设置默认文本大小
     */
    public void setDefaultTextSize(int textSize) {
        preferences.edit().putInt("default_text_size", textSize).apply();
    }

    /**
     * 获取默认文本颜色
     */
    public String getDefaultTextColor() {
        return preferences.getString("default_text_color", DEFAULT_TEXT_COLOR);
    }

    /**
     * 设置默认文本颜色
     */
    public void setDefaultTextColor(String textColor) {
        preferences.edit().putString("default_text_color", textColor).apply();
    }

    /**
     * 获取默认背景颜色
     */
    public String getDefaultBgColor() {
        return preferences.getString("default_bg_color", DEFAULT_BG_COLOR);
    }

    /**
     * 设置默认背景颜色
     */
    public void setDefaultBgColor(String bgColor) {
        preferences.edit().putString("default_bg_color", bgColor).apply();
    }

    /**
     * 获取默认图像宽度
     */
    public int getDefaultImageWidth() {
        return preferences.getInt("default_image_width", DEFAULT_IMAGE_WIDTH);
    }

    /**
     * 设置默认图像宽度
     */
    public void setDefaultImageWidth(int imageWidth) {
        preferences.edit().putInt("default_image_width", imageWidth).apply();
    }

    /**
     * 是否保存文本副本
     */
    public boolean isSaveTextCopy() {
        return preferences.getBoolean("save_text_copy", true);
    }

    /**
     * 设置是否保存文本副本
     */
    public void setSaveTextCopy(boolean saveTextCopy) {
        preferences.edit().putBoolean("save_text_copy", saveTextCopy).apply();
    }

    /**
     * 获取存储位置
     */
    public String getStorageLocation() {
        return preferences.getString("storage_location", null);
    }

    /**
     * 设置存储位置
     */
    public void setStorageLocation(String location) {
        preferences.edit().putString("storage_location", location).apply();
    }
}