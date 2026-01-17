
import React, { useState, useRef, useEffect } from 'react';

interface Step1EditorProps {
  pages: string[];
  setPages: (pages: string[]) => void;
  onNext: () => void;
}

const Step1Editor: React.FC<Step1EditorProps> = ({ pages, setPages, onNext }) => {
  const [lastFocusedIdx, setLastFocusedIdx] = useState<number>(0);
  const [cursorPos, setCursorPos] = useState<number>(0);
  const textRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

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
        <button 
          onClick={insertPageBreakAtCursor}
          className="w-full max-w-sm mx-auto flex items-center justify-center gap-3 py-4 px-4 bg-primary text-white rounded-[2rem] font-bold text-sm tracking-widest shadow-[0_20px_40px_rgba(46,110,118,0.4)] hover:scale-[0.98] active:scale-95 transition-all border border-white/10"
        >
          <span className="material-symbols-outlined text-[20px]">add_notes</span>
          <span>在此处分页</span>
        </button>
      </div>
    </div>
  );
};

export default Step1Editor;
