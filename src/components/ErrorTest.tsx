import React, { useState } from 'react';
import ErrorAlert from './ErrorAlert';
import api from '../utils/api';
import { ErrorType, createError } from '../utils/errorHandler';
import logger from '../utils/logger';

const ErrorTest: React.FC = () => {
  const [error, setError] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // 测试不同类型的错误
  const testError = (type: ErrorType) => {
    const testError = createError({
      type,
      message: `测试 ${type} 错误`,
      details: { test: '测试详情' }
    });
    setError(testError);
  };

  // 测试网络错误（模拟 API 请求失败）
  const testNetworkError = async () => {
    setLoading(true);
    try {
      // 故意请求一个不存在的端点
      await api.get('/non-existent-endpoint');
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  // 测试组件错误
  const testComponentError = () => {
    // 故意抛出一个错误
    throw new Error('测试组件错误');
  };

  // 测试日志记录
  const testLogging = () => {
    logger.debug('测试调试日志', { data: { test: 'debug' } });
    logger.info('测试信息日志', { data: { test: 'info' } });
    logger.warn('测试警告日志', { data: { test: 'warn' } });
    logger.error('测试错误日志', { data: { test: 'error' } });
    logger.fatal('测试致命错误日志', { data: { test: 'fatal' } });
    alert('日志测试完成，请查看控制台');
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-6">错误处理测试</h1>
      
      {error && (
        <div className="mb-6">
          <ErrorAlert error={error} onClose={() => setError(null)} />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <button
          onClick={() => testError(ErrorType.NETWORK)}
          className="bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-md transition duration-300"
        >
          测试网络错误
        </button>
        <button
          onClick={() => testError(ErrorType.AUTHENTICATION)}
          className="bg-yellow-100 hover:bg-yellow-200 text-yellow-700 px-4 py-2 rounded-md transition duration-300"
        >
          测试认证错误
        </button>
        <button
          onClick={() => testError(ErrorType.VALIDATION)}
          className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-md transition duration-300"
        >
          测试验证错误
        </button>
        <button
          onClick={() => testError(ErrorType.SERVER)}
          className="bg-purple-100 hover:bg-purple-200 text-purple-700 px-4 py-2 rounded-md transition duration-300"
        >
          测试服务器错误
        </button>
      </div>

      <div className="mb-6">
        <button
          onClick={testNetworkError}
          disabled={loading}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-md transition duration-300 mr-4"
        >
          {loading ? '测试中...' : '测试 API 错误（网络请求）'}
        </button>
        <button
          onClick={testComponentError}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md transition duration-300"
        >
          测试组件错误（会触发 ErrorBoundary）
        </button>
      </div>

      <div>
        <button
          onClick={testLogging}
          className="bg-green-100 hover:bg-green-200 text-green-700 px-4 py-2 rounded-md transition duration-300"
        >
          测试日志记录
        </button>
      </div>

      <div className="mt-8 p-4 bg-gray-100 rounded-md">
        <h2 className="text-lg font-semibold mb-2">测试说明</h2>
        <ul className="list-disc list-inside text-sm text-gray-600">
          <li>点击不同的错误类型按钮，测试错误提示组件的显示</li>
          <li>点击 "测试 API 错误" 按钮，测试网络请求错误和重试机制</li>
          <li>点击 "测试组件错误" 按钮，测试 ErrorBoundary 的捕获功能</li>
          <li>点击 "测试日志记录" 按钮，测试结构化日志的输出</li>
        </ul>
      </div>
    </div>
  );
};

export default ErrorTest;