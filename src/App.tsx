import React, { useState, useEffect, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { setSecureItem, getSecureItem, removeSecureItem } from './utils/secureStorage';
import PerformanceMonitor from './components/PerformanceMonitor';
import ErrorBoundary from './components/ErrorBoundary';
import logger from './utils/logger';
import authService from './services/authService';

// 懒加载组件
const Home = React.lazy(() => import('./components/Home'));
const LetterList = React.lazy(() => import('./components/LetterList'));
const CreateLetter = React.lazy(() => import('./components/CreateLetter'));
const LetterDetail = React.lazy(() => import('./components/LetterDetail'));
const NFT = React.lazy(() => import('./components/NFT'));
const BadgeWall = React.lazy(() => import('./components/BadgeWall'));
const BrowserCompatibilityTest = React.lazy(() => import('./components/BrowserCompatibilityTest'));
const ErrorTest = React.lazy(() => import('./components/ErrorTest'));

interface User {
  id: string;
  name: string;
  email: string;
}

// 全局错误处理
window.addEventListener('error', (event) => {
  logger.error('全局未捕获错误', {
    error: event.error?.message || '未知错误',
    stack: event.error?.stack,
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno
  });
});

// 全局 Promise 拒绝处理
window.addEventListener('unhandledrejection', (event) => {
  logger.error('全局 Promise 拒绝', {
    reason: event.reason?.message || event.reason
  });
});

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // 检查本地存储中的 token
  useEffect(() => {
    const token = getSecureItem('token');
    const userData = getSecureItem('user');
    if (token && userData) {
      setUser(userData);
      setSecureItem('userId', userData.id);
    }
  }, []);

  // 监听滚动事件
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      let authResponse;
      if (isLogin) {
        // 调用登录API
        authResponse = await authService.login(email, password);
      } else {
        // 调用注册API
        authResponse = await authService.register(name, email, password);
      }
      
      // 存储 token 和用户信息
      setSecureItem('token', authResponse.token);
      setSecureItem('user', authResponse.user);
      setSecureItem('userId', authResponse.user.id);
      setUser(authResponse.user);
    } catch (err: any) {
      // 处理错误
      if (err.response && err.response.data) {
        if (err.response.data.errors) {
          setError(err.response.data.errors.map((error: any) => error.msg).join('; '));
        } else if (err.response.data.msg) {
          setError(err.response.data.msg);
        } else if (err.response.data.error) {
          setError(err.response.data.error);
        } else {
          setError('登录/注册失败');
        }
      } else {
        setError(err instanceof Error ? err.message : '发生错误');
      }
    }
  };

  const handleLogout = () => {
    removeSecureItem('token');
    removeSecureItem('user');
    removeSecureItem('userId');
    setUser(null);
  };

  if (user) {
    return (
      <ErrorBoundary>
        <Router>
          <PerformanceMonitor />
          <div className="min-h-screen flex flex-col bg-gray-50">
            {/* 导航栏 */}
            <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md' : 'bg-white shadow-sm'}`}>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                  <div className="flex items-center">
                    <Link to="/" className="text-xl font-semibold text-gray-900">
                      情绪博物馆
                    </Link>
                    {/* 桌面端导航 */}
                    <div className="hidden md:flex ml-10 items-center space-x-4">
                      <Link to="/" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200">
                        首页
                      </Link>
                      <Link to="/letters" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200">
                        时光信笺
                      </Link>
                      <Link to="/nft" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200">
                        NFT铸造
                      </Link>
                      <Link to="/badges" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200">
                        徽章墙
                      </Link>
                      <Link to="/test" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200">
                        兼容性测试
                      </Link>
                      <Link to="/error-test" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200">
                        错误测试
                      </Link>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="hidden md:flex items-center">
                      <span className="text-sm text-gray-700 mr-4">
                        欢迎，{user.name}
                      </span>
                      <button
                        onClick={handleLogout}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1 rounded-md text-sm font-medium transition-colors duration-200"
                      >
                        退出
                      </button>
                    </div>
                    {/* 移动端菜单按钮 */}
                    <button
                      onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                      className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200"
                      aria-label="打开菜单"
                    >
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        {isMobileMenuOpen ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        )}
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
              {/* 移动端菜单 */}
              {isMobileMenuOpen && (
                <div className="md:hidden bg-white border-t border-gray-200 shadow-lg">
                  <div className="px-4 py-3 space-y-1">
                    <Link 
                      to="/" 
                      className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors duration-200"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      首页
                    </Link>
                    <Link 
                      to="/letters" 
                      className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors duration-200"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      时光信笺
                    </Link>
                    <Link 
                      to="/nft" 
                      className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors duration-200"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      NFT铸造
                    </Link>
                    <Link 
                      to="/badges" 
                      className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors duration-200"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      徽章墙
                    </Link>
                    <Link 
                      to="/test" 
                      className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors duration-200"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      兼容性测试
                    </Link>
                    <Link 
                      to="/error-test" 
                      className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors duration-200"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      错误测试
                    </Link>
                    <div className="pt-4 pb-3 border-t border-gray-200">
                      <div className="flex items-center px-3">
                        <div className="flex-shrink-0">
                          <span className="text-sm font-medium text-gray-700">{user.name}</span>
                        </div>
                      </div>
                      <div className="mt-3 space-y-1">
                        <button
                          onClick={() => {
                            handleLogout();
                            setIsMobileMenuOpen(false);
                          }}
                          className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors duration-200"
                        >
                          退出
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </nav>

            {/* 主要内容 */}
            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
              <Suspense fallback={<div className="loading">加载中...</div>}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/letters" element={<LetterList />} />
                  <Route path="/letters/create" element={<CreateLetter />} />
                  <Route path="/letters/:id" element={<LetterDetail />} />
                  <Route path="/nft" element={<NFT />} />
                  <Route path="/badges" element={<BadgeWall />} />
                  <Route path="/test" element={<BrowserCompatibilityTest />} />
                  <Route path="/error-test" element={<ErrorTest />} />
                </Routes>
              </Suspense>
            </main>

            {/* 页脚 */}
            <footer className="app-footer">
              <p>© 2026 情绪博物馆 - 让每一份情绪都值得被看见</p>
            </footer>
          </div>
        </Router>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">
              {isLogin ? '登录' : '注册'}
            </h1>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  姓名
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                邮箱
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                密码
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}
            <div>
              <button
                type="submit"
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition duration-300"
              >
                {isLogin ? '登录' : '注册'}
              </button>
            </div>
          </form>
          <div className="text-center">
            {isLogin ? (
              <p className="text-sm text-gray-600">
                还没有账号？{' '}
                <a
                  href="#"
                  onClick={() => setIsLogin(false)}
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  立即注册
                </a>
              </p>
            ) : (
              <p className="text-sm text-gray-600">
                已有账号？{' '}
                <a
                  href="#"
                  onClick={() => setIsLogin(true)}
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  立即登录
                </a>
              </p>
            )}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default App;