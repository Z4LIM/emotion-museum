import React, { useState, useEffect } from 'react';

interface EmotionStamp {
  id: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
  obtainedAt: string;
  resonanceChain: ResonanceChain[];
}

interface ResonanceChain {
  id: string;
  fromUserId: string;
  toUserId: string;
  resonanceContent: string;
  timestamp: string;
}

const EmotionStamp: React.FC = () => {
  const [stamps, setStamps] = useState<EmotionStamp[]>([]);
  const [selectedStamp, setSelectedStamp] = useState<EmotionStamp | null>(null);

  // 模拟数据
  useEffect(() => {
    const mockStamps: EmotionStamp[] = [
      {
        id: '1',
        name: '共情者',
        description: '发送了10次真诚的共鸣',
        emoji: '🤝',
        color: '#7C3AED',
        obtainedAt: '2026-04-10',
        resonanceChain: [
          {
            id: '1',
            fromUserId: 'user1',
            toUserId: 'user2',
            resonanceContent: '我能感受到你的焦虑，你不是一个人。',
            timestamp: '2026-04-10T10:00:00'
          },
          {
            id: '2',
            fromUserId: 'user2',
            toUserId: 'user3',
            resonanceContent: '看到你这么开心，我也感到很高兴。',
            timestamp: '2026-04-11T14:00:00'
          }
        ]
      },
      {
        id: '2',
        name: '温暖传递者',
        description: '发送了5次温暖的共鸣',
        emoji: '❤️',
        color: '#EF4444',
        obtainedAt: '2026-04-12',
        resonanceChain: [
          {
            id: '3',
            fromUserId: 'user1',
            toUserId: 'user4',
            resonanceContent: '孤独是人类共有的感受，你并不孤独。',
            timestamp: '2026-04-12T09:00:00'
          }
        ]
      },
      {
        id: '3',
        name: '理解者',
        description: '发送了8次理解的共鸣',
        emoji: '💡',
        color: '#F59E0B',
        obtainedAt: '2026-04-14',
        resonanceChain: [
          {
            id: '4',
            fromUserId: 'user1',
            toUserId: 'user5',
            resonanceContent: '这种感觉我也有过，它会慢慢过去的。',
            timestamp: '2026-04-14T16:00:00'
          },
          {
            id: '5',
            fromUserId: 'user5',
            toUserId: 'user6',
            resonanceContent: '你表达得很真实，这需要勇气。',
            timestamp: '2026-04-14T17:00:00'
          },
          {
            id: '6',
            fromUserId: 'user6',
            toUserId: 'user7',
            resonanceContent: '看到你的分享，我想对你说：一切都会好起来的。',
            timestamp: '2026-04-14T18:00:00'
          }
        ]
      }
    ];
    setStamps(mockStamps);
  }, []);

  const handleStampClick = (stamp: EmotionStamp) => {
    setSelectedStamp(stamp);
  };

  return (
    <div className="emotion-stamp">
      <h2>情绪邮票与共鸣链</h2>
      
      <div className="stamps-grid">
        {stamps.map(stamp => (
          <div 
            key={stamp.id} 
            className="stamp-card"
            style={{ borderColor: stamp.color }}
            onClick={() => handleStampClick(stamp)}
          >
            <div className="stamp-emoji" style={{ backgroundColor: stamp.color + '20' }}>
              <span style={{ fontSize: '2rem' }}>{stamp.emoji}</span>
            </div>
            <h3>{stamp.name}</h3>
            <p>{stamp.description}</p>
            <span className="obtained-date">获得于: {stamp.obtainedAt}</span>
          </div>
        ))}
      </div>

      {selectedStamp && (
        <div className="resonance-chain-modal">
          <div className="modal-header">
            <h3>{selectedStamp.name} - 共鸣链</h3>
            <button 
              className="close-btn"
              onClick={() => setSelectedStamp(null)}
            >
              ×
            </button>
          </div>
          <div className="chain-content">
            {selectedStamp.resonanceChain.map((chain, index) => (
              <div key={chain.id} className="chain-item">
                <div className="chain-arrow">
                  {index < selectedStamp.resonanceChain.length - 1 && (
                    <div className="arrow"></div>
                  )}
                </div>
                <div className="chain-content">
                  <p className="resonance-text">{chain.resonanceContent}</p>
                  <span className="chain-time">{new Date(chain.timestamp).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmotionStamp;