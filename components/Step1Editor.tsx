
import React, { useState, useRef, useEffect } from 'react';

interface Step1EditorProps {
  pages: string[];
  setPages: (pages: string[]) => void;
  onNext: () => void;
}

const Step1Editor: React.FC<Step1EditorProps> = ({ pages, setPages, onNext }) => {
  const [lastFocusedIdx, setLastFocusedIdx] = useState<number>(0);
  const [cursorPos, setCursorPos] = useState<number>(0);
  const [autoMenuOpen, setAutoMenuOpen] = useState<boolean>(false);
  const [autoMode, setAutoMode] = useState<'count' | 'height'>('count');
  const [targetCount, setTargetCount] = useState<number>(3);
  const [targetHeight, setTargetHeight] = useState<number>(900);
  const textRefs = useRef<(HTMLTextAreaElement | null)[]>([]);
  const measureRef = useRef<HTMLDivElement | null>(null);

  // 自动调整文本框高度
  const adjustHeight = (el: HTMLTextAreaElement | null) => {
    if (el) {
      el.style.height = '0px';
      const newHeight = Math.max(el.scrollHeight, 150); // 增加最小点击区域
      el.style.height = newHeight + 'px';
    }
  };

  useEffect(() => {
    pages.forEach((_, idx) => {
      if (textRefs.current[idx]) {
        adjustHeight(textRefs.current[idx]);
      }
    });
  }, [pages]);

  const updatePage = (index: number, content: string) => {
    const newPages = [...pages];
    newPages[index] = content;
    setPages(newPages);
  };

  const measureTextHeight = (text: string, width: number) => {
    const measurer = measureRef.current;
    if (!measurer) return 0;
    // 同步 textarea 的字体与行高，确保高度测量一致
    const base = textRefs.current[0];
    const style = base ? getComputedStyle(base) : null;
    measurer.style.fontSize = style?.fontSize || '18px';
    measurer.style.lineHeight = style?.lineHeight || '1.625';
    measurer.style.fontFamily = style?.fontFamily || 'inherit';
    measurer.style.fontWeight = style?.fontWeight || '400';
    measurer.style.whiteSpace = 'pre-wrap';
    measurer.style.wordBreak = 'break-word';
    measurer.style.width = `${width}px`;
    measurer.textContent = text || ' ';
    return measurer.scrollHeight;
  };

  const autoPaginateByCount = (count: number) => {
    if (count <= 0) return;
    const joined = pages.join('\n');
    const slice = Math.max(1, Math.ceil(joined.length / count));
    const result: string[] = [];
    for (let i = 0; i < joined.length; i += slice) {
      result.push(joined.slice(i, i + slice));
    }
    setPages(result);
  };

  const autoPaginateByHeight = (height: number) => {
    if (height <= 0) return;
    const width = textRefs.current[0]?.clientWidth || 640;
    const measurer = measureRef.current;
    const base = textRefs.current[0];
    const style = base ? getComputedStyle(base) : null;
    const lineHeightPx = style ? parseFloat(style.lineHeight) || 28 : 28;
    const fontSizePx = style ? parseFloat(style.fontSize) || 18 : 18;
    const sample = '汉字MWmw';
    let avgCharWidth = 10;
    if (measurer) {
      measurer.style.fontSize = style?.fontSize || `${fontSizePx}px`;
      measurer.style.lineHeight = style?.lineHeight || `${lineHeightPx}px`;
      measurer.style.fontFamily = style?.fontFamily || 'inherit';
      measurer.textContent = sample;
      const total = measurer.getBoundingClientRect().width;
      avgCharWidth = Math.max(6, total / sample.length);
    }
    const linesPerPage = Math.max(1, Math.floor(height / lineHeightPx));
    const charsPerLine = Math.max(1, Math.floor(width / avgCharWidth));
    const charsPerPage = Math.max(1, linesPerPage * charsPerLine);

    const joined = pages.join('\n');
    const result: string[] = [];
    for (let i = 0; i < joined.length; i += charsPerPage) {
      result.push(joined.slice(i, i + charsPerPage));
    }
    if (result.length) setPages(result);
  };

  const handleAutoPaginate = () => {
    setAutoMenuOpen(false);
    if (autoMode === 'count') {
      if (!Number.isFinite(targetCount) || targetCount <= 0) return;
      autoPaginateByCount(targetCount);
    } else {
      if (!Number.isFinite(targetHeight) || targetHeight <= 0) return;
      autoPaginateByHeight(targetHeight);
    }
  };

  const insertPageBreakAtCursor = () => {
    const idx = lastFocusedIdx;
    const currentText = pages[idx] || "";
    const before = currentText.substring(0, cursorPos);
    const after = currentText.substring(cursorPos);

    const newPages = [...pages];
    newPages[idx] = before;
    newPages.splice(idx + 1, 0, after);
    setPages(newPages);
    
    setTimeout(() => {
      textRefs.current[idx + 1]?.focus();
    }, 50);
  };

  const removePage = (index: number) => {
    if (pages.length <= 1) return;
    const newPages = [...pages];
    newPages.splice(index, 1);
    setPages(newPages);
  };

  const handleFocus = (idx: number, e: React.FocusEvent<HTMLTextAreaElement>) => {
    setLastFocusedIdx(idx);
    setCursorPos(e.target.selectionStart);
  };

  const handleSelect = (e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    setCursorPos(e.currentTarget.selectionStart);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background-dark relative">
      <header className="flex items-center p-4 justify-between z-20 border-b border-white/5 shrink-0 bg-background-dark/80 backdrop-blur-md">
        <button className="text-white flex items-center justify-center p-2 opacity-30 cursor-not-allowed">
          <span className="material-symbols-outlined">close</span>
        </button>
        <div className="flex flex-col items-center">
          <h2 className="text-white text-lg font-bold tracking-tight">文本录入</h2>
          <p className="text-[10px] uppercase tracking-widest text-primary font-bold">GADFLY EDITOR</p>
        </div>
        <button 
          onClick={onNext}
          className="bg-primary text-white text-xs font-bold px-6 py-2 rounded-full hover:bg-primary/90 transition-all active:scale-95 shadow-lg shadow-primary/20"
        >
          下一步
        </button>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-6 py-6 pb-40">
        {pages.map((content, idx) => (
          <React.Fragment key={idx}>
            <div className="flex items-center justify-between mb-4 mt-2">
              <span className="text-[10px] font-black tracking-widest uppercase bg-white/5 px-2 py-1 rounded text-white/40 border border-white/5">
                PAGE {idx + 1}
              </span>
              <span className="text-[10px] font-bold text-white/20 tracking-tighter">
                {content.length > 0 ? `${content.length} CHARS` : 'EMPTY'}
              </span>
            </div>
            
            <div className="relative group mb-10 min-h-[150px]">
              <textarea
                ref={el => { textRefs.current[idx] = el; }}
                className="w-full bg-transparent border-none focus:ring-0 focus:outline-none text-[#E0E0E0] font-body text-lg leading-relaxed resize-none p-0 overflow-hidden placeholder:text-white/30 transition-colors"
                value={content}
                onFocus={(e) => handleFocus(idx, e)}
                onSelect={handleSelect}
                onKeyUp={handleSelect}
                onMouseUp={handleSelect}
                onChange={(e) => updatePage(idx, e.target.value)}
                // 更新占位符为用户要求的文本
                placeholder={idx === 0 ? "欢迎使用Gadfly，点击输入文本" : "在此处继续输入内容..."}
                spellCheck={false}
                style={{ minHeight: '150px' }}
              />
              {idx > 0 && (
                <button 
                  onClick={() => removePage(idx)}
                  className="absolute -right-2 -top-8 flex items-center gap-1 text-red-500/40 hover:text-red-500 transition-colors bg-red-500/5 px-2 py-1 rounded-md"
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                  <span className="text-[9px] font-bold uppercase">移除页</span>
                </button>
              )}
            </div>
            
            {idx < pages.length - 1 && (
              <div className="relative my-6 py-2 flex flex-col items-center">
                <div className="w-full h-px page-break-line opacity-20"></div>
                <div className="absolute top-1/2 -translate-y-1/2 bg-background-dark px-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[14px]">content_cut</span>
                  <h3 className="text-primary tracking-[0.3em] text-[9px] font-black uppercase">分页点</h3>
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
      </main>

      {/* 底部悬浮按钮 */}
      <div className="absolute bottom-0 left-0 right-0 p-6 z-30 bg-gradient-to-t from-background-dark via-background-dark/95 to-transparent pt-16">
        <div className="w-full max-w-sm mx-auto flex flex-col gap-3">
          <button 
            onClick={insertPageBreakAtCursor}
            className="w-full flex items-center justify-center gap-3 py-4 px-4 bg-primary text-white rounded-[2rem] font-bold text-sm tracking-widest shadow-[0_20px_40px_rgba(46,110,118,0.4)] hover:scale-[0.98] active:scale-95 transition-all border border-white/10"
          >
            <span className="material-symbols-outlined text-[20px]">add_notes</span>
            <span>在此处分页</span>
          </button>
          <button
            onClick={() => setAutoMenuOpen((v) => !v)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-white/10 text-white rounded-2xl font-bold text-xs tracking-[0.2em] border border-white/15 hover:bg-white/15 active:scale-95 transition"
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            <span>自动分页</span>
          </button>
          {autoMenuOpen && (
            <div className="w-full rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2 text-white text-xs">
              <p className="text-[11px] font-black tracking-[0.2em] text-primary">选择方式</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setAutoMode('count')}
                  className={`flex-1 rounded-xl px-3 py-2 border ${autoMode === 'count' ? 'border-primary bg-primary/15 text-white' : 'border-white/15 bg-white/5 text-white/70'}`}
                >按页数</button>
                <button
                  onClick={() => setAutoMode('height')}
                  className={`flex-1 rounded-xl px-3 py-2 border ${autoMode === 'height' ? 'border-primary bg-primary/15 text-white' : 'border-white/15 bg-white/5 text-white/70'}`}
                >按高度</button>
              </div>
              {autoMode === 'count' ? (
                <div className="space-y-1">
                  <label className="text-white/60 text-[11px]">目标页数</label>
                  <input
                    type="number"
                    min={1}
                    value={targetCount > 0 ? targetCount : ''}
                    onChange={(e) => {
                      const v = parseInt(e.target.value || '');
                      setTargetCount(Number.isFinite(v) && v > 0 ? v : 0);
                    }}
                    className="w-full bg-background-dark/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none"
                  />
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="text-white/60 text-[11px]">单页目标高度 (px)</label>
                  <input
                    type="number"
                    min={200}
                    value={targetHeight > 0 ? targetHeight : ''}
                    onChange={(e) => {
                      const v = parseInt(e.target.value || '');
                      setTargetHeight(Number.isFinite(v) && v > 0 ? v : 0);
                    }}
                    className="w-full bg-background-dark/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none"
                  />
                </div>
              )}
              <button
                onClick={handleAutoPaginate}
                className="w-full flex items-center justify-center bg-primary text-white rounded-xl px-3 py-2 font-bold text-xs tracking-[0.2em] border border-primary/50 hover:bg-primary/90 active:scale-95"
              >
                <span className="material-symbols-outlined text-sm mr-1">bolt</span>
                自动分页
              </button>
              <p className="text-white/50 leading-relaxed text-[11px]">基于当前字体和宽度粗略计算，可能需要微调。</p>
            </div>
          )}
        </div>
      </div>

      {/* 隐藏测量容器 */}
      <div
        ref={measureRef}
        aria-hidden
        className="pointer-events-none fixed opacity-0 z-[-1] whitespace-pre-wrap break-words"
        style={{
          fontSize: '18px',
          lineHeight: '1.625',
          fontFamily: 'inherit',
          padding: 0,
          border: 'none',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word'
        }}
      />
    </div>
  );
};

export default Step1Editor;
