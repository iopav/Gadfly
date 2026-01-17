
import React, { useState, useRef, useEffect } from 'react';
import { StyleConfig } from '../types';
import { BG_PRESETS, FONT_FAMILIES } from '../constants';

interface Step2LayoutProps {
  pages: string[];
  setPages: (pages: string[]) => void;
  selectedIndex: number;
  setSelectedIndex: (idx: number) => void;
  style: StyleConfig;
  setStyle: (style: StyleConfig) => void;
  onBack: () => void;
  onNext: () => void;
}

const Step2Layout: React.FC<Step2LayoutProps> = ({ 
  pages, setPages, selectedIndex, setSelectedIndex, style, setStyle, onBack, onNext 
}) => {
  const [activeTab, setActiveTab] = useState<'layout' | 'type' | 'color' | 'canvas'>('layout');
  const [colorMode, setColorMode] = useState<'text' | 'bg'>('text');
  const [isDragging, setIsDragging] = useState(false);
  const [showCustomFontInput, setShowCustomFontInput] = useState(false);
  const [customFontName, setCustomFontName] = useState('');
  const [previewScale, setPreviewScale] = useState(0.4); 
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const calculateScale = () => {
      if (wrapperRef.current) {
        const availableWidth = wrapperRef.current.clientWidth - 48; 
        const scale = Math.min(availableWidth / style.canvasWidth, 1); 
        setPreviewScale(Math.max(scale, 0.3)); 
      }
    };

    calculateScale();
    window.addEventListener('resize', calculateScale);
    return () => window.removeEventListener('resize', calculateScale);
  }, [style.canvasWidth]);

  useEffect(() => {
    const isPreset = FONT_FAMILIES.some(f => f.value === style.fontFamily);
    if (!isPreset && style.fontFamily !== 'sans-serif' && style.fontFamily !== 'serif') {
      setShowCustomFontInput(true);
      setCustomFontName(style.fontFamily);
    }
  }, []);

  const handleStart = (clientX: number, clientY: number) => {
    if (style.snapCenter) return;
    setIsDragging(true);
  };

  const handleMove = (clientX: number, clientY: number, movementX: number, movementY: number) => {
    if (isDragging && !style.snapCenter) {
      setStyle({
        ...style,
        offsetX: style.offsetX + movementX / previewScale,
        offsetY: style.offsetY + movementY / previewScale
      });
    }
  };

  const handleEnd = () => setIsDragging(false);

  const onMouseDown = (e: React.MouseEvent) => handleStart(e.clientX, e.clientY);
  const onMouseMove = (e: React.MouseEvent) => {
    if (isDragging) handleMove(e.clientX, e.clientY, e.movementX, e.movementY);
  };

  const lastTouch = useRef({ x: 0, y: 0 });
  const onTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    lastTouch.current = { x: touch.clientX, y: touch.clientY };
    handleStart(touch.clientX, touch.clientY);
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (isDragging) {
      const touch = e.touches[0];
      const movementX = touch.clientX - lastTouch.current.x;
      const movementY = touch.clientY - lastTouch.current.y;
      lastTouch.current = { x: touch.clientX, y: touch.clientY };
      handleMove(touch.clientX, touch.clientY, movementX, movementY);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setStyle({ ...style, backgroundImage: url });
    }
  };

  const handleContentInput = () => {
    if (contentRef.current) {
      const newPages = [...pages];
      newPages[selectedIndex] = contentRef.current.innerHTML;
      setPages(newPages);
    }
  };

  const execCmd = (cmd: string, value?: string) => {
    document.execCommand(cmd, false, value);
    handleContentInput();
  };

  const handleFontSelect = (fontValue: string) => {
    setShowCustomFontInput(false);
    setStyle({ ...style, fontFamily: fontValue });
  };

  const handleCustomFontChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setCustomFontName(name);
    setStyle({ ...style, fontFamily: name });
  };

  const textColors = ['#FFFFFF', '#000000', '#333333', '#666666', '#1E40AF', '#971f1f', '#041d07', '#ffffff', '#9070c7', '#fae652'];
  const bgColors = ['#FFFFFF', '#F9FAFB', '#F3F4F6', '#E5E7EB', '#1F2937', '#111827', '#FEF3C7', '#DBEAFE', '#E0E7FF', '#FCE7F3'];

  return (
    <div 
      className="flex flex-col bg-background-dark text-white overflow-hidden w-full h-full relative" 
      onMouseMove={onMouseMove} 
      onMouseUp={handleEnd}
      onTouchMove={onTouchMove}
      onTouchEnd={handleEnd}
    >
      <header className="flex items-center p-4 justify-between z-20 border-b border-white/5 shrink-0 bg-background-dark">
        <button onClick={onBack} className="text-primary flex size-10 items-center justify-center rounded-full hover:bg-primary/10 transition-colors">
          <span className="material-symbols-outlined">arrow_back_ios_new</span>
        </button>
        <h2 className="text-lg font-bold tracking-tight">预览与设计</h2>
        <button onClick={onNext} className="bg-primary text-white text-sm font-bold px-4 py-2 rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all">
          预览导出
        </button>
      </header>

      {/* Page Selector */}
      <div className="flex px-4 py-3 bg-background-dark overflow-x-auto no-scrollbar border-b border-white/5 shrink-0">
        <div className="flex h-10 flex-1 items-center justify-center rounded-xl bg-panel-dark p-1">
          {pages.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              className={`flex-1 h-full rounded-lg px-2 text-[11px] font-bold uppercase tracking-wider transition-all ${
                selectedIndex === idx ? 'bg-background-dark text-primary shadow-sm' : 'text-[#9fb9bc]'
              }`}
            >
              P{idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Canvas Preview Area */}
      <div 
        ref={wrapperRef}
        className="flex-1 flex flex-col items-center justify-start py-8 bg-[#111111] overflow-y-auto overflow-x-hidden relative no-scrollbar"
      >
        <div 
           style={{
             transform: `scale(${previewScale})`,
             transformOrigin: 'top center',
             marginBottom: `-${(1 - previewScale) * 100}%` 
           }}
        >
          <div 
            ref={containerRef}
            className="relative shadow-2xl ring-1 ring-white/10 flex flex-col transition-[background-color] duration-300 rounded-[20px] overflow-hidden"
            style={{ 
              backgroundImage: style.backgroundImage ? `url(${style.backgroundImage})` : 'none',
              backgroundColor: style.backgroundColor,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              width: `${style.canvasWidth}px`, 
              minHeight: '400px', 
              height: 'auto', 
              justifyContent: style.snapCenter ? 'center' : 'flex-start'
            }}
          >
            <div 
              className={`relative w-full ${style.snapCenter ? '' : 'cursor-move'}`}
              onMouseDown={onMouseDown}
              onTouchStart={onTouchStart}
              style={{
                paddingTop: style.snapCenter ? '40px' : `${40 + style.offsetY}px`,
                paddingBottom: '40px',
                paddingLeft: `${style.padding + (style.snapCenter ? 0 : style.offsetX)}px`,
                paddingRight: `${style.padding - (style.snapCenter ? 0 : style.offsetX)}px`,
                boxSizing: 'border-box',
                flexGrow: 1, 
                display: 'flex',
                flexDirection: 'column',
                transition: isDragging ? 'none' : 'padding 0.3s ease',
              }}
            >
              <div className="relative w-full h-full flex flex-col">
                <span className="inline-block self-start px-3 py-1 mb-6 text-[14px] font-bold tracking-widest uppercase bg-primary text-white rounded select-none">Design Space</span>
                
                <div
                  ref={contentRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={handleContentInput}
                  className="outline-none focus:ring-2 focus:ring-primary/20 rounded-lg p-2 transition-all leading-relaxed break-words w-full flex-1"
                  style={{ 
                    color: style.textColor, 
                    textAlign: style.alignment,
                    fontSize: `${style.fontSize}px`, 
                    fontFamily: style.fontFamily,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    lineHeight: '1.6',
                    minHeight: '1em'
                  }}
                  dangerouslySetInnerHTML={{ __html: pages[selectedIndex] }}
                />

                <div className="mt-auto pt-10 pb-4 text-center opacity-30 pointer-events-none">
                  <p className="text-[14px] font-black uppercase tracking-[0.3em]" style={{ color: style.textColor }}>Page {selectedIndex + 1}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {!style.snapCenter && (
          <div className="mt-6 bg-primary/10 border border-primary/20 px-4 py-2 rounded-full flex items-center gap-2 transition-all shrink-0 z-10">
            <span className="material-symbols-outlined text-[16px] text-primary">open_with</span>
            <span className="text-[10px] font-black text-primary uppercase tracking-widest">Free Layout Enabled</span>
          </div>
        )}
      </div>

      {/* Bottom Customization Panel */}
      <div className="bg-panel-dark rounded-t-[2.5rem] shadow-2xl shrink-0 z-20">
        <div className="flex border-b border-white/5 px-6 justify-between overflow-x-auto no-scrollbar">
          {[
            { id: 'layout', icon: 'dashboard_customize', label: '布局' },
            { id: 'type', icon: 'text_fields', label: '文字' },
            { id: 'color', icon: 'palette', label: '颜色' },
            { id: 'canvas', icon: 'image', label: '画布' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex flex-col items-center justify-center gap-1 pb-3 pt-5 flex-1 border-b-[3px] transition-colors whitespace-nowrap min-w-[60px] ${
                activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-[#9fb9bc]'
              }`}
            >
              <span className={`material-symbols-outlined text-[22px] ${activeTab === tab.id ? 'fill-1' : ''}`}>{tab.icon}</span>
              <p className="text-[10px] font-bold uppercase tracking-wider">{tab.label}</p>
            </button>
          ))}
        </div>

        <div className="p-6 space-y-6 min-h-[220px] max-h-[35vh] overflow-y-auto no-scrollbar pb-10">
          {activeTab === 'layout' && (
            <div className="space-y-6">
              <div className="flex gap-2 bg-background-dark p-1 rounded-xl">
                <button onClick={() => execCmd('bold')} className="flex-1 py-2 hover:bg-white/5 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">format_bold</span>
                </button>
                <button onClick={() => execCmd('italic')} className="flex-1 py-2 hover:bg-white/5 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">format_italic</span>
                </button>
                <div className="w-px h-6 bg-white/10 self-center"></div>
                {(['left', 'center', 'right'] as const).map((align) => (
                  <button
                    key={align}
                    onClick={() => setStyle({ ...style, alignment: align })}
                    className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center ${
                      style.alignment === align ? 'bg-primary text-white shadow-sm' : 'text-[#9fb9bc]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {align === 'left' ? 'format_align_left' : align === 'center' ? 'format_align_center' : 'format_align_right'}
                    </span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">内边距</p>
                    <p className="text-primary text-[10px] font-bold">{style.padding}px</p>
                  </div>
                  <input type="range" min="-20" max="200" value={style.padding} onChange={(e) => setStyle({ ...style, padding: parseInt(e.target.value) })} className="w-full h-1.5 bg-background-dark rounded-full appearance-none cursor-pointer accent-primary" />
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">画布宽</p>
                    <p className="text-primary text-[10px] font-bold">{style.canvasWidth}px</p>
                  </div>
                  <input type="range" min="300" max="1400" step="10" value={style.canvasWidth} onChange={(e) => setStyle({ ...style, canvasWidth: parseInt(e.target.value) })} className="w-full h-1.5 bg-background-dark rounded-full appearance-none cursor-pointer accent-primary" />
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 pr-8 rounded-2xl bg-white/5">
                <div className="flex flex-col">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">锁定居中</p>
                  <p className="text-[8px] text-white/20 uppercase tracking-tighter">关闭后可自由拖拽</p>
                </div>
                <button onClick={() => {
                  setStyle({ ...style, snapCenter: !style.snapCenter, offsetX: 0, offsetY: 0 });
                }} className={`ios-switch transition-all ${style.snapCenter ? 'bg-primary' : 'bg-slate-700'}`}>
                  <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition duration-200 ${style.snapCenter ? 'translate-x-5' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'type' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">字体库</p>
                <div className="grid grid-cols-3 gap-2">
                  {FONT_FAMILIES.map((f) => (
                    <button key={f.value} onClick={() => handleFontSelect(f.value)} className={`py-2 px-3 rounded-xl text-[10px] font-medium border transition-all truncate ${!showCustomFontInput && style.fontFamily === f.value ? 'border-primary bg-primary/10 text-primary' : 'border-white/5 bg-white/5 text-[#9fb9bc]'}`} style={{ fontFamily: f.value }}>{f.name}</button>
                  ))}
                  <button onClick={() => setShowCustomFontInput(true)} className={`py-2 px-3 rounded-xl text-[10px] font-medium border transition-all ${showCustomFontInput ? 'border-primary bg-primary/10 text-primary' : 'border-white/5 bg-white/5 text-[#9fb9bc]'}`}>高级</button>
                </div>
                {showCustomFontInput && (
                  <div className="mt-3">
                    <input type="text" placeholder="输入本地字体名称" value={customFontName} onChange={handleCustomFontChange} className="w-full bg-white/5 border border-white/10 rounded-xl text-[11px] px-3 py-2 text-white placeholder:text-white/20" />
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">文字大小</p>
                  <p className="text-primary text-[10px] font-bold">{style.fontSize}px</p>
                </div>
                <input type="range" min="12" max="200" value={style.fontSize} onChange={(e) => setStyle({ ...style, fontSize: parseInt(e.target.value) })} className="w-full h-1.5 bg-background-dark rounded-full appearance-none cursor-pointer accent-primary" />
              </div>
            </div>
          )}

          {activeTab === 'color' && (
            <div className="space-y-4">
              <div className="flex bg-background-dark p-1 rounded-2xl">
                <button onClick={() => setColorMode('text')} className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all ${colorMode === 'text' ? 'bg-primary text-white' : 'text-[#9fb9bc]'}`}>前景</button>
                <button onClick={() => setColorMode('bg')} className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all ${colorMode === 'bg' ? 'bg-primary text-white' : 'text-[#9fb9bc]'}`}>背景</button>
              </div>
              <div className="grid grid-cols-5 gap-3 pt-2">
                {(colorMode === 'text' ? textColors : bgColors).map((color) => (
                  <button key={color} onClick={() => setStyle({ ...style, [colorMode === 'text' ? 'textColor' : 'backgroundColor']: color })} className={`size-10 rounded-full border-2 transition-transform active:scale-90 ${ (colorMode === 'text' ? style.textColor : style.backgroundColor) === color ? 'border-primary' : 'border-transparent'}`} style={{ backgroundColor: color }} />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'canvas' && (
            <div className="space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">背景预设</p>
              <div className="grid grid-cols-3 gap-3">
                <button 
                  onClick={() => fileInputRef.current?.click()} 
                  className="flex flex-col items-center justify-center gap-1 aspect-square w-full rounded-2xl bg-white/5 border border-dashed border-white/20 hover:bg-white/10 transition-colors"
                >
                  <span className="material-symbols-outlined text-xl">add_photo_alternate</span>
                  <span className="text-[10px] font-bold uppercase">上传</span>
                </button>
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
                
                <button 
                  onClick={() => setStyle({ ...style, backgroundImage: '' })} 
                  className={`aspect-square w-full rounded-2xl bg-white/5 border-2 flex flex-col items-center justify-center transition-all ${style.backgroundImage === '' ? 'border-primary bg-primary/5' : 'border-transparent'}`}
                >
                  <span className="material-symbols-outlined opacity-30">block</span>
                  <span className="text-[8px] font-bold uppercase opacity-30 mt-1">无背景</span>
                </button>

                {BG_PRESETS.map((url, i) => (
                  <button 
                    key={i} 
                    onClick={() => setStyle({ ...style, backgroundImage: url })} 
                    className={`aspect-square w-full rounded-2xl bg-cover bg-center border-2 transition-all active:scale-95 ${style.backgroundImage === url ? 'border-primary ring-2 ring-primary/20' : 'border-transparent'}`} 
                    style={{ backgroundImage: `url(${url})` }} 
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Step2Layout;
