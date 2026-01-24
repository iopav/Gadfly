
import React, { useState, useRef, useLayoutEffect } from 'react';
import { AppState, PaginationPreset, StyleConfig, WatermarkConfig } from '../types';
import { formatPagination, base64ToBlob } from '../utils/helpers';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { toPng } from 'html-to-image';
import JSZip from 'jszip';

interface Step3ExportProps {
  pages: string[];
  style: StyleConfig;
  paginationStyle: PaginationPreset;
  setPaginationStyle: (p: PaginationPreset) => void;
  customFormat: string;
  setCustomFormat: (f: string) => void;
  watermark: WatermarkConfig;
  setWatermark: (w: WatermarkConfig) => void;
  onBack: () => void;
  onSaveSettings?: () => void;
}

const Toast = ({ message, visible }: { message: string; visible: boolean }) => (
  <div className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[200] transition-all duration-500 pointer-events-none w-[80%] max-w-[320px] ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
    <div className="bg-black/90 backdrop-blur-xl border border-primary/30 text-white px-6 py-5 rounded-3xl shadow-2xl flex flex-col items-center gap-3 text-center">
      <div className="size-12 rounded-full bg-primary/20 flex items-center justify-center">
        <span className="material-symbols-outlined text-primary text-3xl">verified</span>
      </div>
      <div>
        <p className="text-base font-bold tracking-tight mb-1">操作成功</p>
        <p className="text-xs text-white/60 leading-relaxed whitespace-pre-wrap">{message}</p>
      </div>
    </div>
  </div>
);

// 子组件用于处理单个页面的高度测量和渲染
const PreviewItem = React.forwardRef<HTMLDivElement, {
  content: string;
  idx: number;
  total: number;
  style: StyleConfig;
  paginationStyle: PaginationPreset;
  customFormat: string;
  watermark: WatermarkConfig;
}>(({ content, idx, total, style, paginationStyle, customFormat, watermark }, ref) => {
  const innerRef = useRef<HTMLDivElement>(null);
  const [scaledHeight, setScaledHeight] = useState<number | string>('auto');
  // 动态计算缩放比例：容器最大宽度约为 448px (max-w-[480px] - padding)
  const containerMaxWidth = 448;
  const scale = Math.min(containerMaxWidth / style.canvasWidth, 1);

  // 使用 useLayoutEffect 在渲染后立即测量高度并设置给容器
  useLayoutEffect(() => {
    if (innerRef.current) {
      const height = innerRef.current.offsetHeight;
      setScaledHeight(height * scale);
    }
  }, [content, style, total]);

  return (
    <div 
      className="relative rounded-[20px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)] border border-white/5"
      style={{ 
        width: `${style.canvasWidth * scale}px`,
        height: scaledHeight !== 'auto' ? `${scaledHeight}px` : 'auto'
      }}
    >
      <div 
        ref={(el) => {
          (innerRef as any).current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) (ref as any).current = el;
        }}
        className={`relative bg-cover bg-center flex flex-col transition-all`}
        style={{ 
          backgroundImage: style.backgroundImage ? `url(${style.backgroundImage})` : 'none',
          backgroundColor: style.backgroundColor,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          minHeight: '400px', // 对应调整后的 Step2 最小高度
          height: 'auto',
          justifyContent: style.snapCenter ? 'center' : 'flex-start',
          width: `${style.canvasWidth}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          borderRadius: '20px',
          overflow: 'hidden'
        }}
      >
        {/* Watermark */}
        {watermark.enabled && (
          <div 
            className="absolute inset-0 flex flex-wrap items-center justify-center pointer-events-none rotate-[-30deg] gap-12 overflow-hidden z-10"
            style={{ opacity: watermark.opacity / 100 }}
          >
            {Array.from({ length: 24 }).map((_, i) => (
              <span key={i} className="text-white text-3xl font-black tracking-tighter opacity-30 whitespace-nowrap drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] uppercase">
                {watermark.text}
              </span>
            ))}
          </div>
        )}

        <div 
          className="w-full pointer-events-none z-0 relative flex flex-col flex-1"
          style={{ 
            paddingTop: style.snapCenter ? '40px' : `${40 + style.offsetY}px`,
            paddingBottom: '40px',
            paddingLeft: style.alignment === 'center'
              ? `${style.padding}px`
              : `${style.padding + (style.snapCenter ? 0 : style.offsetX)}px`,
            paddingRight: style.alignment === 'center'
              ? `${style.padding}px`
              : `${style.padding - (style.snapCenter ? 0 : style.offsetX)}px`,
            boxSizing: 'border-box'
          }}
        >
          <div className="relative w-full h-full flex flex-col">
            <span className="inline-block self-start px-3 py-1 mb-6 text-[14px] font-bold tracking-widest uppercase bg-primary text-white rounded select-none" style={{ display: 'none' }}>Design Space</span>
            
            {/* Spacer to match Design Space Tag position */}
            <div className="h-6 mb-4 opacity-0">Spacer</div> 

            <div
              className="leading-relaxed break-words w-full"
              style={{ 
                color: style.textColor, 
                textAlign: style.alignment,
                fontSize: `${style.fontSize}px`, 
                fontFamily: style.fontFamily,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                lineHeight: '1.6',
                letterSpacing: '0.02em',
                wordSpacing: '0.05em',
                textIndent: '0',
                verticalAlign: 'baseline',
                fontStyle: 'normal',
                fontVariant: 'normal'
              } as React.CSSProperties & {
                textRendering?: string;
                WebkitFontSmoothing?: string;
                MozOsxFontSmoothing?: string;
              }}
              dangerouslySetInnerHTML={{ __html: content }}
            />

            <div className="mt-auto pt-10 pb-4 text-center opacity-30 pointer-events-none">
              <p className="text-[14px] font-black uppercase tracking-[0.3em]" style={{ color: style.textColor }}>
                {formatPagination(idx, total, paginationStyle, customFormat)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

const Step3Export: React.FC<Step3ExportProps> = ({
  pages, style, paginationStyle, setPaginationStyle, customFormat, setCustomFormat, watermark, setWatermark, onBack, onSaveSettings
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [toast, setToast] = useState({ visible: false, message: '' });
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  // 动态计算缩放比例以适配屏幕宽度
  const containerMaxWidth = 448;
  const scale = Math.min(containerMaxWidth / style.canvasWidth, 1);

  const showToastMessage = (msg: string) => {
    setToast({ visible: true, message: msg });
    setTimeout(() => setToast({ visible: false, message: '' }), 4000);
  };

  const capturePage = async (index: number): Promise<string> => {
    const element = pageRefs.current[index];
    if (!element) return '';

    // 克隆元素
    const clone = element.cloneNode(true) as HTMLElement;
    
    // 创建临时容器
    const tempContainer = document.createElement('div');
    tempContainer.style.position = 'absolute';
    tempContainer.style.left = '-9999px';
    tempContainer.style.top = '-9999px';
    tempContainer.style.width = `${style.canvasWidth}px`;
    tempContainer.style.backgroundColor = style.backgroundColor;
    document.body.appendChild(tempContainer);
    
    // 移除缩放变换
    clone.style.transform = 'none';
    clone.style.width = `${style.canvasWidth}px`;
    clone.style.height = 'auto';

    const scaledNodes = clone.querySelectorAll<HTMLElement>('[style*="transform: scale"]');
    scaledNodes.forEach((node) => {
      node.style.transform = 'none';
      node.style.width = `${style.canvasWidth}px`;
      node.style.height = 'auto';
    });
    
    // 移除 Design Space 标签
    const designSpaceLabel = clone.querySelector('span:not(.material-symbols-outlined)');
    if (designSpaceLabel && designSpaceLabel.textContent?.includes('Design Space')) {
      designSpaceLabel.remove();
    }
    
    // 简化排版：用 html-to-image 时直接使用浏览器排版，无需额外补偿
    const textContainers = clone.querySelectorAll<HTMLElement>('div[style*="whiteSpace"], [class*="break-words"]');
    textContainers.forEach((textNode) => {
      // 移除可能干扰的 Tailwind 类
      textNode.classList.remove('leading-relaxed');
    });
    
    tempContainer.appendChild(clone);

    // 临时禁用远程字体 stylesheet，避免 html-to-image 再次发起网络请求导致阻塞
    const fontLinks = Array.from(document.querySelectorAll<HTMLLinkElement>('link[href*="fonts.googleapis.com"]'));
    const previousStates = fontLinks.map((el) => ({ el, disabled: el.disabled, media: el.media }));
    fontLinks.forEach((el) => {
      el.disabled = true;
      el.media = 'print';
    });

    let dataUrl = '';
    try {
      // 使用 PNG 保持高质量
      dataUrl = await toPng(clone, {
        pixelRatio: 2,
        width: style.canvasWidth,
        backgroundColor: style.backgroundColor
      });
    } finally {
      // 恢复字体 link 状态，保证界面字体不受影响
      previousStates.forEach(({ el, disabled, media }) => {
        el.disabled = disabled;
        el.media = media;
      });
    }

    // 清理临时容器
    document.body.removeChild(tempContainer);
    
    return dataUrl;
  };

  const saveToDevice = async (dataUrl: string, filename: string): Promise<boolean> => {
    if (Capacitor.isNativePlatform()) {
      try {
        const base64Data = dataUrl.split(',')[1];
        await Filesystem.writeFile({
          path: filename,
          data: base64Data,
          directory: Directory.Documents,
        });
        return true;
      } catch (e) {
        console.error('Native save failed:', e);
        return false;
      }
    } else {
      try {
        const link = document.createElement('a');
        link.download = filename;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return true;
      } catch (err) {
        console.error('Web download failed:', err);
        return false;
      }
    }
  };

  const handleSaveAll = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportProgress(0);
    
    try {
      let successCount = 0;
      for (let i = 0; i < pages.length; i++) {
        const dataUrl = await capturePage(i);
        if (dataUrl) {
          const filename = `gadfly_${Date.now()}_p${i + 1}.png`;
          const ok = await saveToDevice(dataUrl, filename);
          if (ok) successCount++;
        }
        setExportProgress(Math.round(((i + 1) / pages.length) * 100));
      }

      if (successCount > 0) {
        // 保存用户设置
        if (onSaveSettings) {
          onSaveSettings();
        }
        const msg = Capacitor.isNativePlatform() 
          ? `已保存 ${successCount} 张图片\n请在【文件管理 -> Documents】查看`
          : `已导出 ${successCount} 张图片\n查看浏览器下载内容`;
        showToastMessage(msg);
      }
    } catch (err) {
      console.error('Export error:', err);
      showToastMessage('导出过程出错，请检查权限');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportZip = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportProgress(0);
    try {
      const zip = new JSZip();
      for (let i = 0; i < pages.length; i++) {
        const dataUrl = await capturePage(i);
        if (dataUrl) {
          const base64Data = dataUrl.split(',')[1];
          zip.file(`gadfly_page_${i + 1}.png`, base64Data, { base64: true });
        }
        setExportProgress(Math.round(((i + 1) / pages.length) * 100));
      }
      const content = await zip.generateAsync({ type: 'blob' });
      
      if (Capacitor.isNativePlatform()) {
          const reader = new FileReader();
          reader.readAsDataURL(content);
          reader.onloadend = async () => {
              const base64data = (reader.result as string).split(',')[1];
              await Filesystem.writeFile({
                  path: `gadfly_pack_${Date.now()}.zip`,
                  data: base64data,
                  directory: Directory.Documents
              });
              // 保存用户设置
              if (onSaveSettings) {
                onSaveSettings();
              }
              showToastMessage("压缩包已保存至文档目录");
          }
      } else {
          const link = document.createElement('a');
          link.href = URL.createObjectURL(content);
          link.download = `gadfly_package_${Date.now()}.zip`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          // 保存用户设置
          if (onSaveSettings) {
            onSaveSettings();
          }
          showToastMessage("压缩包已生成");
      }
    } catch (err) {
      console.error('ZIP error:', err);
      showToastMessage('打包失败');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background-dark text-white overflow-hidden relative">
      <Toast visible={toast.visible} message={toast.message} />

      {isExporting && (
        <div className="absolute inset-0 z-[100] bg-black/85 backdrop-blur-2xl flex flex-col items-center justify-center animate-in fade-in duration-300">
          <div className="relative size-32 mb-8">
            <svg className="size-full -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="16" fill="none" className="stroke-white/5" strokeWidth="1.5"></circle>
              <circle 
                cx="18" cy="18" r="16" fill="none" 
                className="stroke-primary transition-all duration-300" 
                strokeWidth="1.5" 
                strokeDasharray="100" 
                strokeDashoffset={100 - exportProgress}
                strokeLinecap="round"
              ></circle>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-black text-white leading-none">{exportProgress}%</span>
              <span className="text-[8px] font-bold text-primary tracking-tighter mt-1 uppercase tracking-[0.2em]">Rendering</span>
            </div>
          </div>
          <h3 className="text-base font-black tracking-[0.3em] uppercase mb-2 text-primary">High Fidelity Render</h3>
          <p className="text-[10px] text-white/30 uppercase tracking-widest animate-pulse">正在写入存储...</p>
        </div>
      )}

      <header className="sticky top-0 z-30 flex items-center bg-background-dark/90 backdrop-blur-md p-4 justify-between border-b border-white/5">
        <button onClick={onBack} className="flex size-10 items-center justify-center rounded-full hover:bg-white/5 transition-colors cursor-pointer active:scale-90">
          <span className="material-symbols-outlined text-2xl">arrow_back_ios_new</span>
        </button>
        <h2 className="text-xs font-bold tracking-[0.3em] flex-1 text-center uppercase text-slate-400">Export Artwork</h2>
        <div className="flex size-10 items-center justify-center rounded-full opacity-0"></div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar pb-64 pt-6">
        <div className="p-4 flex flex-col gap-10">
          <section>
            <div className="px-4 mb-8 border-l-2 border-primary/40">
               <p className="text-primary font-bold text-[10px] tracking-widest uppercase mb-0.5">Final Preview</p>
               <p className="text-slate-500 text-[10px] uppercase font-medium">Auto-expanding Background</p>
            </div>

            <div className="flex flex-col items-center space-y-16 w-full">
              {pages.map((content, idx) => (
                <div key={idx} style={{ 
                  transform: `scale(${scale})`,
                  transformOrigin: 'top center',
                  marginBottom: `${-(1 - scale) * 100}%`,
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'center'
                }}>
                  <PreviewItem 
                    ref={el => { pageRefs.current[idx] = el; }}
                    content={content}
                    idx={idx}
                    total={pages.length}
                    style={style}
                    paginationStyle={paginationStyle}
                    customFormat={customFormat}
                    watermark={watermark}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Settings Section */}
          <section className="px-2 space-y-10">
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-5 pl-2 border-l border-white/10">页码样式</h3>
              <div className="grid grid-cols-2 gap-3">
                {(['ARABIC', 'ROMAN', 'CHINESE', 'CUSTOM'] as PaginationPreset[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPaginationStyle(p)}
                    className={`flex flex-col gap-2 p-5 rounded-3xl border transition-all items-start ${
                      paginationStyle === p ? 'border-primary bg-primary/5' : 'border-white/5 bg-white/5'
                    }`}
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{p}</span>
                    <span className="text-base font-bold text-white/90">
                      {p === 'CUSTOM' ? (
                        <input className="w-full bg-transparent border-none p-0 focus:ring-0 text-sm font-black" value={customFormat} onChange={(e) => setCustomFormat(e.target.value)} onClick={e => e.stopPropagation()} placeholder="自定义格式" />
                      ) : formatPagination(0, pages.length, p, '')}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-5 pl-2 pr-8 border-l border-white/10">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">数字水印</h3>
                <button onClick={() => setWatermark({ ...watermark, enabled: !watermark.enabled })} className={`ios-switch ${watermark.enabled ? 'bg-primary' : 'bg-slate-700'}`}>
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition ${watermark.enabled ? 'translate-x-5' : 'translate-x-1'}`} />
                </button>
              </div>
              {watermark.enabled && (
                <div className="p-6 rounded-3xl bg-white/5 space-y-5 animate-in slide-in-from-top-2 duration-300">
                  <input type="text" value={watermark.text} onChange={(e) => setWatermark({ ...watermark, text: e.target.value })} className="w-full bg-background-dark/50 border-none rounded-2xl text-sm px-4 py-3 text-white font-bold placeholder:text-white/20" placeholder="水印文字" />
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between items-center px-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">透明度</span>
                      <span className="text-[10px] font-bold text-primary">{watermark.opacity}%</span>
                    </div>
                    <input type="range" min="0" max="100" value={watermark.opacity} onChange={(e) => setWatermark({ ...watermark, opacity: parseInt(e.target.value) })} className="w-full h-1 bg-white/10 rounded-lg appearance-none accent-primary cursor-pointer" />
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-background-dark via-background-dark/95 to-transparent pt-16 pb-2 px-6">
        <div className="max-w-md mx-auto space-y-4">
          <div className="text-center text-[11px] text-slate-500 tracking-wider pb-2 border-b border-white/5">
            <p>©iopav 报错反馈 <a href="https://github.com/iopav" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">github/iopav</a></p>
          </div>
          
          <button onClick={handleSaveAll} disabled={isExporting} className="flex w-full items-center justify-center rounded-[2rem] h-16 bg-primary text-white gap-4 text-base font-black transition-all active:scale-95 shadow-xl disabled:opacity-50 uppercase tracking-widest">
            <span className="material-symbols-outlined text-2xl">save_alt</span>
            <span>保存作品集</span>
          </button>
          
          <div className="flex gap-4">
            <button onClick={handleExportZip} disabled={isExporting} className="flex-1 flex items-center justify-center rounded-3xl h-14 bg-white/5 border border-white/10 text-slate-400 gap-2 text-xs font-bold uppercase tracking-wider">
              <span className="material-symbols-outlined text-lg">archive</span>
              <span>打包下载</span>
            </button>
            <button onClick={onBack} disabled={isExporting} className="flex-1 flex items-center justify-center rounded-3xl h-14 bg-white/5 border border-white/10 text-slate-400 gap-2 text-xs font-bold uppercase tracking-wider">
              <span className="material-symbols-outlined text-lg">edit_note</span>
              <span>返回设计</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Step3Export;
