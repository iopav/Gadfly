
export const toRoman = (num: number): string => {
  const lookup: { [key: string]: number } = { M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 };
  let roman = '';
  for (let i in lookup) {
    while (num >= lookup[i]) {
      roman += i;
      num -= lookup[i];
    }
  }
  return roman;
};

export const toChinese = (num: number): string => {
  const chineseNums = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  if (num <= 10) return `第${chineseNums[num]}页`;
  return `第${num}页`;
};

export const formatPagination = (index: number, total: number, preset: string, customFormat: string): string => {
  const current = index + 1;
  switch (preset) {
    case 'ARABIC':
      return `${current} / ${total}`;
    case 'ROMAN':
      return `${toRoman(current)} / ${toRoman(total)}`;
    case 'CHINESE':
      return toChinese(current);
    case 'CUSTOM':
      return customFormat.replace('{{n}}', current.toString());
    default:
      return `${current} / ${total}`;
  }
};

/**
 * 将 Base64 字符串转换为 Blob 对象
 */
export const base64ToBlob = (base64: string, mime: string): Blob => {
  const byteString = atob(base64.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mime });
};
