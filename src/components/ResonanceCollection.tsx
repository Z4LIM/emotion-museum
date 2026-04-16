import React, { useState, useEffect } from 'react';

interface Resonance {
  id: string;
  content: string;
  originalContent: string;
  exhibitId: string;
  exhibitContent: string;
  emotionTags: string[];
  createdAt: string;
  uniquenessScore: number;
  styleTags: string[];
}

const ResonanceCollection: React.FC = () => {
  const [collections, setCollections] = useState<Resonance[]>([]);
  const [selectedTag, setSelectedTag] = useState<string>('all');

  // 模拟数据
  useEffect(() => {
    const mockCollections: Resonance[] = [
      {
        id: '1',
        content: '我能感受到你的焦虑，你不是一个人。',
        originalContent: '我能感受到你的焦虑，你不是一个人。',
        exhibitId: '1',
        exhibitContent: '今天工作压力很大，感觉喘不过气来。但是我知道这只是暂时的，明天会更好。',
        emotionTags: ['焦虑', '压力'],
        createdAt: '2026-04-15T11:00:00',
        uniquenessScore: 85,
        styleTags: ['温暖', '支持']
      },
      {
        id: '2',
        content: '看到你这么开心，我也感到很高兴。珍惜这些美好的时刻。',
        originalContent: '看到你这么开心，我也感到很高兴。珍惜这些美好的时刻。',
        exhibitId: '2',
        exhibitContent: '和朋友聚会很开心，感觉生活充满了希望。',
        emotionTags: ['快乐', '兴奋'],
        createdAt: '2026-04-14T19:00:00',
        uniquenessScore: 92,
        styleTags: ['积极', '真诚']
      },
      {
        id: '3',
        content: '孤独是人类共有的感受，你并不孤独。相信会有人理解你的。',
        originalContent: '孤独是人类共有的感受，你并不孤独。相信会有人理解你的。',
        exhibitId: '3',
        exhibitContent: '今天感到很孤独，好像没有人理解我。',
        emotionTags: ['孤独', '悲伤'],
        createdAt: '2026-04-13T23:00:00',
        uniquenessScore: 88,
        styleTags: ['理解', '安慰']
      }
    ];
    setCollections(mockCollections);
  }, []);

  const uniqueTags = Array.from(new Set(collections.flatMap(item => item.styleTags)));

  const filteredCollections = selectedTag === 'all' 
    ? collections 
    : collections.filter(item => item.styleTags.includes(selectedTag));

  return (
    <div className="resonance-collection">
      <h2>共鸣收藏夹</h2>
      
      <div className="tag-filter">
        <button 
          className={`filter-btn ${selectedTag === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedTag('all')}
        >
          全部
        </button>
        {uniqueTags.map(tag => (
          <button 
            key={tag}
            className={`filter-btn ${selectedTag === tag ? 'active' : ''}`}
            onClick={() => setSelectedTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      <div className="collections-list">
        {filteredCollections.length === 0 ? (
          <p className="no-collections">暂无收藏的共鸣</p>
        ) : (
          filteredCollections.map(resonance => (
            <div key={resonance.id} className="collection-item">
              <div className="resonance-content">
                <p className="resonance-text">{resonance.content}</p>
                <div className="resonance-meta">
                  <span className="uniqueness">唯一性: {resonance.uniquenessScore}/100</span>
                  <span className="date">{new Date(resonance.createdAt).toLocaleString()}</span>
                </div>
              </div>
              <div className="exhibit-preview">
                <p className="exhibit-text">{resonance.exhibitContent}</p>
                <div className="exhibit-tags">
                  {resonance.emotionTags.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="style-tags">
                {resonance.styleTags.map(tag => (
                  <span key={tag} className="style-tag">{tag}</span>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ResonanceCollection;