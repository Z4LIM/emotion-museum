import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { handleError } from './errorHandler';
import logger from './logger';

// 创建 axios 实例
const api: AxiosInstance = axios.create({
  baseURL: 'http://localhost:3001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 重试配置
const RETRY_COUNT = 3;
const RETRY_DELAY = 1000;

// 重试拦截器
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: number };
    
    // 如果没有配置或已经重试过，直接返回错误
    if (!originalRequest || !originalRequest._retry) {
      originalRequest._retry = 0;
    }
    
    // 检查是否需要重试
    const shouldRetry = (
      originalRequest._retry < RETRY_COUNT &&
      error.code === 'ECONNABORTED' ||
      (error.response && error.response.status >= 500)
    );
    
    if (shouldRetry) {
      originalRequest._retry += 1;
      
      // 指数退避延迟
      const delay = Math.pow(2, originalRequest._retry - 1) * RETRY_DELAY;
      
      logger.warn('请求失败，正在重试', {
        url: originalRequest.url,
        retry: originalRequest._retry,
        maxRetries: RETRY_COUNT,
        delay,
        error: error.message
      });
      
      // 延迟重试
      await new Promise(resolve => setTimeout(resolve, delay));
      
      // 重新发送请求
      return api(originalRequest);
    }
    
    // 处理错误
    const handledError = handleError(error, `API 请求失败: ${originalRequest.url}`);
    return Promise.reject(handledError);
  }
);

// 请求拦截器 - 添加认证 token
api.interceptors.request.use(
  (config) => {
    // 从本地存储获取 token
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    if (token) {
      config.headers['x-auth-token'] = token;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;