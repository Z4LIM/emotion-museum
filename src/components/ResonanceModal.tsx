import React, { useState, useEffect } from 'react';
import { EmotionExhibit } from '../types';

interface ResonanceModalProps {
  exhibit: EmotionExhibit;
  onClose: () => void;
  onResonanceSent: () => void;
}

const ResonanceModal: React.FC<ResonanceModalProps> = ({ exhibit, onClose, onResonanceSent }) => {
  const [resonance, setResonance] = useState('');
  const [softenedResonance, setSoftenedResonance] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [uniquenessScore, setUniquenessScore] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // 生成共鸣建议
  useEffect(() => {
    const generateSuggestions = () => {
      const firstEmotion = exhibit.emotionTags.length > 0 ? exhibit.emotionTags[0] : '情绪';
      const baseSuggestions = [
        `我能感受到你的${firstEmotion}，你不是一个人。`,
        `你的分享让我想起了自己类似的经历，谢谢你的坦诚。`,
        `这种感觉我也有过，它会慢慢过去的。`,
        `你表达得很真实，这需要勇气。`,
        `看到你的分享，我想对你说：一切都会好起来的。`
      ];
      setSuggestions(baseSuggestions);
    };
    generateSuggestions();
  }, [exhibit.emotionTags]);

  // AI情感软化
  const handleSoftening = async () => {
    if (!resonance.trim()) return;
    
    setIsLoading(true);
    // 模拟AI处理
    setTimeout(() => {
      const softened = resonance
        .replace(/太糟糕了/g, '确实很不容易')
        .replace(/我好难过/g, '我能感受到你的难过')
        .replace(/没有人理解我/g, '有时候确实会有这种感觉')
        .replace(/烦死了/g, '确实会让人感到烦躁');
      setSoftenedResonance(softened);
      
      // 计算唯一性评分（模拟）
      const score = Math.floor(Math.random() * 30) + 70; // 70-100
      setUniquenessScore(score);
      
      setIsLoading(false);
    }, 1000);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setResonance(suggestion);
  };

  const handleSend = () => {
    // 发送共鸣逻辑
    onResonanceSent();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>发送共鸣</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="exhibit-preview">
          <p className="exhibit-text">{exhibit.content}</p>
          <div className="exhibit-tags">
            {exhibit.emotionTags.map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        </div>
        
        <div className="resonance-form">
          <textarea
            placeholder="写下你的共鸣..."
            value={resonance}
            onChange={(e) => setResonance(e.target.value)}
            maxLength={50}
          />
          <div className="form-actions">
            <button 
              className="soften-btn"
              onClick={handleSoftening}
              disabled={isLoading}
            >
              {isLoading ? 'AI软化中...' : 'AI情感软化'}
            </button>
          </div>
          
          {softenedResonance && (
            <div className="softened-resonance">
              <h4>软化后：</h4>
              <p>{softenedResonance}</p>
              {uniquenessScore > 0 && (
                <div className="uniqueness-score">
                  唯一性评分：{uniquenessScore}/100
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="suggestions-section">
          <h4>共鸣建议：</h4>
          <div className="suggestions-list">
            {suggestions.map((suggestion, index) => (
              <button 
                key={index}
                className="suggestion-btn"
                onClick={() => handleSuggestionClick(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
        
        <div className="modal-footer">
          <button className="cancel-btn" onClick={onClose}>
            取消
          </button>
          <button 
            className="send-btn"
            onClick={handleSend}
            disabled={!resonance.trim()}
          >
            发送共鸣
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResonanceModal;