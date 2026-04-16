import React, { useState } from 'react';
import KeyboardAvoidingView from './KeyboardAvoidingView';

const BrowserCompatibilityTest: React.FC = () => {
  const [inputValue, setInputValue] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 浏览器检测
  const getBrowserName = () => {
    const userAgent = navigator.userAgent;
    if (userAgent.includes('Chrome') && !userAgent.includes('Edg')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari';
    if (userAgent.includes('Edg')) return 'Edge';
    return 'Other';
  };

  const browserName = getBrowserName();

  return (
    <KeyboardAvoidingView>
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold text-center mb-10">浏览器兼容性测试</h1>
        
        <div className="text-center mb-8">
          <p className="text-lg">当前浏览器: <strong>{browserName}</strong></p>
        </div>
        
        {/* 兼容性提示 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <h3 className="font-semibold text-blue-700 mb-2">兼容性提示</h3>
          <ul className="list-disc pl-5 text-blue-600">
            <li>Chrome: 支持所有现代特性</li>
            <li>Firefox: 支持大部分现代特性</li>
            <li>Safari: 注意CSS Grid和某些新特性的支持</li>
            <li>Edge: 基于Chromium，兼容性良好</li>
          </ul>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          {/* 表单测试 */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">表单测试</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="test-input" className="block text-sm font-medium text-gray-700 mb-1">
                  输入框测试
                </label>
                <input
                  type="text"
                  id="test-input"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="请输入文本"
                  style={{ WebkitAppearance: 'none', appearance: 'none' }}
                />
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn bg-purple-600 text-white"
                style={{ cursor: 'pointer' }}
              >
                打开模态框
              </button>
            </div>
          </div>

          {/* 网格布局测试 */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">网格布局测试</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                <div key={item} className="bg-purple-100 p-4 rounded-lg text-center" style={{ boxSizing: 'border-box' }}>
                  项目 {item}
                </div>
              ))}
            </div>
          </div>

          {/* 触摸交互测试 */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">触摸交互测试</h2>
            <div className="space-y-4">
              <button 
                className="touchable w-full bg-blue-500 text-white py-3 rounded-lg text-center"
                style={{ cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}
              >
                触摸按钮 1
              </button>
              <button 
                className="touchable w-full bg-green-500 text-white py-3 rounded-lg text-center"
                style={{ cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}
              >
                触摸按钮 2
              </button>
              <button 
                className="touchable w-full bg-yellow-500 text-white py-3 rounded-lg text-center"
                style={{ cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}
              >
                触摸按钮 3
              </button>
            </div>
          </div>

          {/* 响应式测试 */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">响应式测试</h2>
            <div className="space-y-2">
              <div className="h-4 bg-red-500 rounded" style={{ width: '100%' }}></div>
              <div className="h-4 bg-green-500 rounded" style={{ width: '75%' }}></div>
              <div className="h-4 bg-blue-500 rounded" style={{ width: '50%' }}></div>
              <div className="h-4 bg-yellow-500 rounded" style={{ width: '25%' }}></div>
            </div>
            <p className="mt-4 text-sm text-gray-600">
              调整浏览器窗口大小，查看布局变化
            </p>
          </div>
        </div>

        {/* 模态框测试 */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full" style={{ maxWidth: '90%', boxSizing: 'border-box' }}>
              <h3 className="text-xl font-semibold mb-4">模态框测试</h3>
              <p>这是一个测试模态框，用于测试浏览器兼容性。</p>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="btn bg-gray-500 text-white"
                  style={{ cursor: 'pointer' }}
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </KeyboardAvoidingView>
  );
};

export default BrowserCompatibilityTest;