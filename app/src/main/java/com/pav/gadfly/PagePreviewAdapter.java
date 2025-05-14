package com.pav.gadfly;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.List;

/**
 * 用于显示页面预览的RecyclerView适配器
 */
public class PagePreviewAdapter extends RecyclerView.Adapter<PagePreviewAdapter.PageViewHolder> {

    private final Context context;
    private final List<TextPage> pages;
    private final PageActionListener listener;
    private int selectedPosition = -1;

    /**
     * 页面操作监听接口
     */
    public interface PageActionListener {
        void onDeleteBreak(int position);
        void onMoveUp(int position);
        void onMoveDown(int position);
    }

    /**
     * 构造函数
     */
    public PagePreviewAdapter(Context context, List<TextPage> pages, PageActionListener listener) {
        this.context = context;
        this.pages = pages;
        this.listener = listener;
    }

    @NonNull
    @Override
    public PageViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_page_preview, parent, false);
        return new PageViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull PageViewHolder holder, int position) {
        TextPage page = pages.get(position);

        // 设置页面编号
        holder.textViewPageNumber.setText("第 " + (position + 1) + " 页");

        // 设置预览图像
        if (page.getPreviewBitmap() != null) {
            holder.imageViewPagePreview.setImageBitmap(page.getPreviewBitmap());
        }

        // 设置项目点击事件
        holder.itemView.setOnClickListener(v -> {
            selectedPosition = holder.getAdapterPosition();
            notifyDataSetChanged();
        });

        // 设置删除分页点按钮
        holder.buttonDeletePage.setEnabled(position > 0);
        holder.buttonDeletePage.setOnClickListener(v -> {
            if (listener != null && position > 0) {
                listener.onDeleteBreak(position);
            }
        });

        // 设置上移按钮
        holder.buttonMoveUp.setEnabled(position > 0);
        holder.buttonMoveUp.setOnClickListener(v -> {
            if (listener != null && position > 0) {
                listener.onMoveUp(position);
            }
        });

        // 设置下移按钮
        holder.buttonMoveDown.setEnabled(position < pages.size() - 1);
        holder.buttonMoveDown.setOnClickListener(v -> {
            if (listener != null && position < pages.size() - 1) {
                listener.onMoveDown(position);
            }
        });

        // 高亮选中的项目
        if (position == selectedPosition) {
            holder.itemView.setBackgroundResource(R.drawable.selected_item_background);
        } else {
            holder.itemView.setBackgroundResource(android.R.color.transparent);
        }
    }

    @Override
    public int getItemCount() {
        return pages.size();
    }

    /**
     * 获取当前选中的位置
     */
    public int getSelectedPosition() {
        return selectedPosition;
    }

    /**
     * 设置当前选中位置
     */
    public void setSelectedPosition(int position) {
        this.selectedPosition = position;
        notifyDataSetChanged();
    }

    /**
     * 页面预览的ViewHolder
     */
    static class PageViewHolder extends RecyclerView.ViewHolder {
        TextView textViewPageNumber;
        ImageView imageViewPagePreview;
        Button buttonDeletePage;
        Button buttonMoveUp;
        Button buttonMoveDown;

        PageViewHolder(View itemView) {
            super(itemView);
            textViewPageNumber = itemView.findViewById(R.id.textViewPageNumber);
            imageViewPagePreview = itemView.findViewById(R.id.imageViewPagePreview);
            buttonDeletePage = itemView.findViewById(R.id.buttonDeletePage);
            buttonMoveUp = itemView.findViewById(R.id.buttonMoveUp);
            buttonMoveDown = itemView.findViewById(R.id.buttonMoveDown);
        }
    }
}