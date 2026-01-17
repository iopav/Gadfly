
import React, { useState, useEffect } from 'react';
import { AppStep, AppState, PaginationPreset } from './types';
import { DEFAULT_STYLE, DEFAULT_WATERMARK } from './constants';
import { App as CapacitorApp } from '@capacitor/app';
import Step1Editor from './components/Step1Editor';
import Step2Layout from './components/Step2Layout';
import Step3Export from './components/Step3Export';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    // 初始设置为空字符串，以便显示灰色占位符文本
    pages: [""],
    currentStep: AppStep.EDITOR,
    globalStyle: DEFAULT_STYLE,
    paginationStyle: PaginationPreset.ARABIC,
    customPaginationFormat: "第 {{n}} 页",
    watermark: DEFAULT_WATERMARK,
    selectedPageIndex: 0
  });

  // 应用启动时从 localStorage 加载保存的参数
  useEffect(() => {
    const savedSettings = localStorage.getItem('gadflyUserSettings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        setState(prevState => ({
          ...prevState,
          globalStyle: settings.style || DEFAULT_STYLE,
          watermark: settings.watermark || DEFAULT_WATERMARK,
          paginationStyle: settings.paginationStyle || PaginationPreset.ARABIC,
          customPaginationFormat: settings.customPaginationFormat || "第 {{n}} 页"
        }));
      } catch (e) {
        console.error('Failed to load saved settings:', e);
      }
    }
  }, []);

  // 处理返回键事件
  useEffect(() => {
    const handleBackButton = async () => {
      if (state.currentStep === AppStep.EDITOR) {
        // 在编辑界面按返回，退出应用
        await CapacitorApp.exitApp();
      } else if (state.currentStep === AppStep.LAYOUT) {
        // 在布局界面按返回，回到编辑
        setStep(AppStep.EDITOR);
      } else if (state.currentStep === AppStep.EXPORT) {
        // 在导出界面按返回，回到布局
        setStep(AppStep.LAYOUT);
      }
    };

    const unsubscribe = CapacitorApp.addListener('backButton', handleBackButton);
    
    return () => {
      unsubscribe.remove();
    };
  }, [state.currentStep]);


  const setPages = (pages: string[]) => setState(s => ({ ...s, pages }));
  const setStep = (currentStep: AppStep) => setState(s => ({ ...s, currentStep }));
  const setStyle = (globalStyle: any) => setState(s => ({ ...s, globalStyle }));
  const setSelectedIndex = (idx: number) => setState(s => ({ ...s, selectedPageIndex: idx }));

  // 保存用户参数到 localStorage
  const saveUserSettings = () => {
    const settings = {
      style: state.globalStyle,
      watermark: state.watermark,
      paginationStyle: state.paginationStyle,
      customPaginationFormat: state.customPaginationFormat
    };
    localStorage.setItem('gadflyUserSettings', JSON.stringify(settings));
  };

  return (
  
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#050505] overflow-hidden font-body">
      <div className="w-full h-full max-w-[480px] bg-background-dark relative shadow-2xl overflow-hidden border-x border-white/5 flex flex-col">
        
        {/* Status Bar Placeholder */}
        <div className="w-full h-2 shrink-0 z-50 bg-background-dark pointer-events-none"></div>

        <div className="flex-1 relative overflow-hidden">
          {state.currentStep === AppStep.EDITOR && (
            <Step1Editor 
              pages={state.pages} 
              setPages={setPages} 
              onNext={() => setStep(AppStep.LAYOUT)} 
            />
          )}
          
          {state.currentStep === AppStep.LAYOUT && (
            <Step2Layout
              pages={state.pages}
              setPages={setPages}
              selectedIndex={state.selectedPageIndex}
              setSelectedIndex={setSelectedIndex}
              style={state.globalStyle}
              setStyle={setStyle}
              onBack={() => setStep(AppStep.EDITOR)}
              onNext={() => setStep(AppStep.EXPORT)}
            />
          )}

          {state.currentStep === AppStep.EXPORT && (
            <Step3Export
              pages={state.pages}
              style={state.globalStyle}
              paginationStyle={state.paginationStyle}
              setPaginationStyle={(p) => setState(s => ({ ...s, paginationStyle: p }))}
              customFormat={state.customPaginationFormat}
              setCustomFormat={(f) => setState(s => ({ ...s, customPaginationFormat: f }))}
              watermark={state.watermark}
              setWatermark={(w) => setState(s => ({ ...s, watermark: w }))}
              onBack={() => setStep(AppStep.LAYOUT)}
              onSaveSettings={saveUserSettings}
            />
          )}
        </div>

        
      </div>
    </div>
  );
};

export default App;
