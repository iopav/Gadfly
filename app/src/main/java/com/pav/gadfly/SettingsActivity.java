package com.pav.gadfly;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.MenuItem;

import androidx.appcompat.app.ActionBar;
import androidx.appcompat.app.AppCompatActivity;
import androidx.preference.PreferenceFragmentCompat;

public class SettingsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_settings);

        // 设置返回按钮
        ActionBar actionBar = getSupportActionBar();
        if (actionBar != null) {
            actionBar.setDisplayHomeAsUpEnabled(true);
            actionBar.setTitle("设置");
        }

        // 加载设置Fragment
        getSupportFragmentManager()
                .beginTransaction()
                .replace(R.id.settings_container, new SettingsFragment())
                .commit();
    }

    @Override
    public boolean onOptionsItemSelected(MenuItem item) {
        if (item.getItemId() == android.R.id.home) {
            onBackPressed();
            return true;
        }
        return super.onOptionsItemSelected(item);
    }

    public static class SettingsFragment extends PreferenceFragmentCompat {
        @Override
        public void onCreatePreferences(Bundle savedInstanceState, String rootKey) {
            setPreferencesFromResource(R.xml.preferences, rootKey);

            // 设置存储位置选择点击事件
            androidx.preference.Preference storagePref = findPreference("storage_location");
            if (storagePref != null) {
                storagePref.setOnPreferenceClickListener(preference -> {
                    // 显示存储位置选择对话框，这里只是个示例
                    // 实际实现可能需要使用系统的文件夹选择器
                    return true;
                });
            }

            // 设置版本信息
            androidx.preference.Preference versionPref = findPreference("version");
            if (versionPref != null) {
                try {
                    String versionName = getActivity().getPackageManager()
                            .getPackageInfo(getActivity().getPackageName(), 0).versionName;
                    versionPref.setSummary(versionName);
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }

            // 设置许可证信息点击事件
            androidx.preference.Preference licensesPref = findPreference("licenses");
            if (licensesPref != null) {
                licensesPref.setOnPreferenceClickListener(preference -> {
                    // 显示开源许可证信息对话框
                    return true;
                });
            }
        }
    }
}