// 指数退避重试机制
const retryWithExponentialBackoff = async (fn, maxRetries = 3) => {
  let retries = 0;
  
  while (retries < maxRetries) {
    try {
      return await fn();
    } catch (error) {
      retries++;
      if (retries >= maxRetries) {
        throw error;
      }
      
      // 指数退避延迟
      const delay = Math.pow(2, retries) * 1000 + Math.random() * 1000;
      console.log(`重试 ${retries}/${maxRetries}，延迟 ${Math.round(delay)}ms`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

// 错误分类
exports.errorTypes = {
  VALIDATION_ERROR: {
    code: 400,
    message: '输入验证错误'
  },
  UNAUTHORIZED: {
    code: 401,
    message: '未授权访问'
  },
  FORBIDDEN: {
    code: 403,
    message: '禁止访问'
  },
  NOT_FOUND: {
    code: 404,
    message: '资源不存在'
  },
  CONFLICT: {
    code: 409,
    message: '资源冲突'
  },
  SERVER_ERROR: {
    code: 500,
    message: '服务器内部错误'
  },
  SERVICE_UNAVAILABLE: {
    code: 503,
    message: '服务暂时不可用'
  }
};

// 错误处理函数
exports.createError = (errorType, message = null) => {
  const error = new Error(message || errorType.message);
  error.statusCode = errorType.code;
  error.errorType = errorType;
  return error;
};

// 错误响应中间件
exports.errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || '服务器内部错误';
  
  // 打印详细的错误信息
  console.error('错误信息:', message);
  console.error('错误堆栈:', err.stack);
  
  // 统一的错误响应格式
  const errorResponse = {
    error: {
      code: statusCode,
      message,
      type: err.errorType ? err.errorType.code : 'UNKNOWN',
      timestamp: new Date().toISOString(),
      path: req.path,
      method: req.method,
      details: err.details || null
    }
  };
  
  res.status(statusCode).json(errorResponse);
};

module.exports = {
  retryWithExponentialBackoff,
  ...exports
};