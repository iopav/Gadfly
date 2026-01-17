
export enum AppStep {
  EDITOR = 'EDITOR',
  LAYOUT = 'LAYOUT',
  EXPORT = 'EXPORT'
}

export enum PaginationPreset {
  ARABIC = 'ARABIC',
  ROMAN = 'ROMAN',
  CHINESE = 'CHINESE',
  CUSTOM = 'CUSTOM'
}

export interface StyleConfig {
  padding: number;
  alignment: 'left' | 'center' | 'right';
  snapCenter: boolean;
  fontSize: number;
  textColor: string;
  backgroundColor: string;
  backgroundImage: string;
  fontFamily: string;
  canvasWidth: number;
  offsetX: number; // 新增：横向位移
  offsetY: number; // 新增：纵向位移
}

export interface WatermarkConfig {
  enabled: boolean;
  text: string;
  opacity: number;
}

export interface AppState {
  pages: string[];
  currentStep: AppStep;
  globalStyle: StyleConfig;
  paginationStyle: PaginationPreset;
  customPaginationFormat: string;
  watermark: WatermarkConfig;
  selectedPageIndex: number;
}
