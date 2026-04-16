import React, { useState, useEffect, useMemo, useCallback } from 'react';
import ExhibitCard from './ExhibitCard';
import ResonanceModal from './ResonanceModal';
import { EmotionExhibit } from '../types';


const PublicWall: React.FC = () => {
  const [exhibits, setExhibits] = useState<EmotionExhibit[]>([]);
  const [selectedExhibit, setSelectedExhibit] = useState<EmotionExhibit | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<string>('all');

  // 模拟数据
  useEffect(() => {
    const mockExhibits: EmotionExhibit[] = [
      {
        id: '1',
        content: '今天工作压力很大，感觉喘不过气来。但是我知道这只是暂时的，明天会更好。',
        emotionTags: ['焦虑', '压力'],
        intensity: 7,
        aiResponse: '我能感受到你的压力，这是很正常的。记得给自己一些空间，明天确实会更好。',
        createdAt: '2026-04-15T10:30:00',
        isPublic: true,
        resonanceCount: 12,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=abstract%20anxious%20emotion%20art%20with%20dark%20blues%20and%20purples&image_size=square'
      },
      {
        id: '2',
        content: '和朋友聚会很开心，感觉生活充满了希望。',
        emotionTags: ['快乐', '兴奋'],
        intensity: 8,
        aiResponse: '看到你这么开心，我也感到很高兴。珍惜这些美好的时刻。',
        createdAt: '2026-04-14T18:00:00',
        isPublic: true,
        resonanceCount: 25,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=joyful%20emotion%20art%20with%20bright%20colors%20and%20warm%20tones&image_size=square'
      },
      {
        id: '3',
        content: '今天感到很孤独，好像没有人理解我。',
        emotionTags: ['孤独', '悲伤'],
        intensity: 6,
        aiResponse: '孤独是人类共有的感受，你并不孤独。相信会有人理解你的。',
        createdAt: '2026-04-13T22:00:00',
        isPublic: true,
        resonanceCount: 18,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=lonely%20emotion%20art%20with%20soft%20blues%20and%20empty%20spaces&image_size=square'
      }
    ];
    setExhibits(mockExhibits);
  }, []);

  const handleResonanceClick = useCallback((exhibit: EmotionExhibit) => {
    setSelectedExhibit(exhibit);
    setShowModal(true);
  }, []);

  const handleResonanceSent = useCallback(() => {
    if (selectedExhibit) {
      setExhibits(prev => prev.map(exhibit => 
        exhibit.id === selectedExhibit.id 
          ? { ...exhibit, resonanceCount: exhibit.resonanceCount + 1 }
          : exhibit
      ));
    }
    setShowModal(false);
  }, [selectedExhibit]);

  // 缓存过滤后的展品
  const filteredExhibits = useMemo(() => {
    return filter === 'all' 
      ? exhibits 
      : exhibits.filter(exhibit => exhibit.emotionTags.includes(filter));
  }, [exhibits, filter]);

  // 缓存唯一标签
  const uniqueTags = useMemo(() => {
    return Array.from(new Set(exhibits.flatMap(exhibit => exhibit.emotionTags)));
  }, [exhibits]);

  return (
    <div className="public-wall">
      <div className="filter-section">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          全部
        </button>
        {uniqueTags.map(tag => (
          <button 
            key={tag}
            className={`filter-btn ${filter === tag ? 'active' : ''}`}
            onClick={() => setFilter(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      <div className="exhibits-grid">
        {filteredExhibits.map(exhibit => (
          <ExhibitCard 
            key={exhibit.id} 
            exhibit={exhibit} 
            onResonanceClick={() => handleResonanceClick(exhibit)}
          />
        ))}
      </div>

      {showModal && selectedExhibit && (
        <ResonanceModal 
          exhibit={selectedExhibit} 
          onClose={() => setShowModal(false)}
          onResonanceSent={handleResonanceSent}
        />
      )}
    </div>
  );
};

export default PublicWall;