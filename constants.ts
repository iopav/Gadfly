
import { StyleConfig, WatermarkConfig, PaginationPreset } from './types';

export const DEFAULT_STYLE: StyleConfig = {
  padding: 44,      // 左右内间距 40px，避免文字过于贴边
  alignment: 'left',
  snapCenter: true,
  fontSize: 30,     
  textColor: '#1a1a1a',
  backgroundColor: '#fdfbf7',  // 暖白背景，护眼
  backgroundImage: '', 
  fontFamily: '"Noto Sans SC", sans-serif',  // 思源黑体，最适合中文
  canvasWidth: 720, // 720px 是标准手机虚拟宽度，考虑到边距后实际显示约 640px
  offsetX: 0,
  offsetY: 0
};

export const DEFAULT_WATERMARK: WatermarkConfig = {
  enabled: false, 
  text: 'gadfly', 
  opacity: 20
};

export const BG_PRESETS = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1635776062127-d379bfcba9f8?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=1000&auto=format&fit=crop'
];

export const FONT_FAMILIES = [
  { name: '系统黑体', value: 'sans-serif' },
  { name: '思源黑体', value: '"Noto Sans SC", sans-serif' },
  { name: '雅黑 / MiSans', value: '"MiSans", "Microsoft YaHei", "Hiragino Sans GB", sans-serif' },
  { name: '思源宋体', value: '"Noto Serif SC", "Source Han Serif SC", serif' },
  { name: '系统楷体', value: '"Kaiti", "STKaiti", "KaiTi_GB2312", serif' },
  { name: '等宽字体', value: 'monospace' }
];
