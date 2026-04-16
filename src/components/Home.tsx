import React, { useState, Suspense } from 'react';
import Loading from './Loading';

// 懒加载组件
const PublicWall = React.lazy(() => import('./PublicWall'));
const ResonanceCollection = React.lazy(() => import('./ResonanceCollection'));
const EmotionStamp = React.lazy(() => import('./EmotionStamp'));
const BadgeWall = React.lazy(() => import('./BadgeWall'));
const BadgeTest = React.lazy(() => import('./BadgeTest'));

const Home: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'public' | 'collection' | 'stamp' | 'badges' | 'test'>('public');

  return (
    <div className="home-container">
      <header className="app-header">
        <h1>情绪博物馆</h1>
        <p>在真实中成长，在尊重中自由</p>
      </header>

      <nav className="main-nav">
        <button 
          className={`nav-btn ${activeTab === 'public' ? 'active' : ''}`}
          onClick={() => setActiveTab('public')}
        >
          公开展品
        </button>
        <button 
          className={`nav-btn ${activeTab === 'collection' ? 'active' : ''}`}
          onClick={() => setActiveTab('collection')}
        >
          共鸣收藏
        </button>
        <button 
          className={`nav-btn ${activeTab === 'stamp' ? 'active' : ''}`}
          onClick={() => setActiveTab('stamp')}
        >
          情绪邮票
        </button>
        <button 
          className={`nav-btn ${activeTab === 'badges' ? 'active' : ''}`}
          onClick={() => setActiveTab('badges')}
        >
          我的徽章
        </button>
        <button 
          className={`nav-btn ${activeTab === 'test' ? 'active' : ''}`}
          onClick={() => setActiveTab('test')}
        >
          徽章测试
        </button>
      </nav>

      <main className="main-content">
        <Suspense fallback={<Loading text="加载中..." />}>
          {activeTab === 'public' && <PublicWall />}
          {activeTab === 'collection' && <ResonanceCollection />}
          {activeTab === 'stamp' && <EmotionStamp />}
          {activeTab === 'badges' && <BadgeWall />}
          {activeTab === 'test' && <BadgeTest />}
        </Suspense>
      </main>
    </div>
  );
};

export default Home;