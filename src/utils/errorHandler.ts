// 错误类型枚举
export enum ErrorType {
  NETWORK = 'NETWORK',
  AUTHENTICATION = 'AUTHENTICATION',
  VALIDATION = 'VALIDATION',
  SERVER = 'SERVER',
  CLIENT = 'CLIENT',
  UNKNOWN = 'UNKNOWN'
}

// 错误接口
export interface AppError {
  type: ErrorType;
  message: string;
  code?: string;
  details?: any;
  originalError?: any;
  timestamp: number;
  path?: string;
}

// 创建错误函数
export const createError = (params: Partial<AppError>): AppError => {
  return {
    type: params.type || ErrorType.UNKNOWN,
    message: params.message || '未知错误',
    code: params.code,
    details: params.details,
    originalError: params.originalError,
    timestamp: params.timestamp || Date.now(),
    path: params.path
  };
};

// 错误分类函数
export const categorizeError = (error: any): AppError => {
  if (error.response) {
    // 服务器返回错误状态码
    const { status, data } = error.response;
    
    if (status === 401 || status === 403) {
      return createError({
        type: ErrorType.AUTHENTICATION,
        message: data.message || '认证失败',
        code: data.code,
        details: data,
        originalError: error
      });
    } else if (status >= 400 && status < 500) {
      return createError({
        type: ErrorType.CLIENT,
        message: data.message || '客户端错误',
        code: data.code,
        details: data,
        originalError: error
      });
    } else if (status >= 500) {
      return createError({
        type: ErrorType.SERVER,
        message: data.message || '服务器错误',
        code: data.code,
        details: data,
        originalError: error
      });
    }
  } else if (error.request) {
    // 请求已发送但没有收到响应
    return createError({
      type: ErrorType.NETWORK,
      message: '网络错误，请检查网络连接',
      originalError: error
    });
  }
  
  // 其他错误
  return createError({
    type: ErrorType.UNKNOWN,
    message: error.message || '未知错误',
    originalError: error
  });
};

// 错误处理函数
export const handleError = (error: any, context?: string): AppError => {
  const categorizedError = categorizeError(error);
  
  // 使用结构化日志记录错误
  import('./logger').then(({ default: logger }) => {
    logger.error('错误处理', {
      context: context || 'Unknown Context',
      error: categorizedError,
      originalError: error
    });
  });
  
  return categorizedError;
};