// HTML转义函数，防止XSS攻击
export const sanitizeHtml = (html: string): string => {
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
};

// 安全地显示用户输入的内容
export const safeDisplay = (content: string): string => {
  return sanitizeHtml(content);
};
