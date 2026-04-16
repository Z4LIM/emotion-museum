import React, { useMemo } from 'react';
import { EmotionExhibit } from '../types';

interface ExhibitCardProps {
  exhibit: EmotionExhibit;
  onResonanceClick: () => void;
}

const ExhibitCard: React.FC<ExhibitCardProps> = React.memo(({ exhibit, onResonanceClick }) => {
  // 根据情绪强度生成背景色
  const intensityColor = useMemo(() => {
    if (exhibit.intensity <= 3) return 'bg-blue-50';
    if (exhibit.intensity <= 6) return 'bg-green-50';
    return 'bg-red-50';
  }, [exhibit.intensity]);

  // 格式化日期
  const formattedDate = useMemo(() => {
    return new Date(exhibit.createdAt).toLocaleString();
  }, [exhibit.createdAt]);

  return (
    <div className={`exhibit-card rounded-xl overflow-hidden shadow-lg transition-all duration-300 hover:translate-y-[-5px] hover:shadow-xl ${intensityColor}`}>
      <div className="exhibit-image w-full h-48 rounded-lg overflow-hidden mb-4">
        <img 
          src={exhibit.image} 
          alt="情绪展品" 
          loading="lazy" 
          className="w-full h-full object-cover"
        />
      </div>
      <div className="exhibit-content px-4 pb-4">
        <div className="exhibit-tags flex flex-wrap gap-2 mb-3">
          {exhibit.emotionTags.map(tag => (
            <span key={tag} className="tag bg-gray-100 px-3 py-1 rounded-full text-sm font-medium text-gray-600">{tag}</span>
          ))}
        </div>
        <p className="exhibit-text text-gray-800 text-base leading-relaxed mb-3">{exhibit.content}</p>
        <div className="exhibit-response mb-4">
          <p className="ai-response text-gray-600 text-sm leading-relaxed italic">🤖 {exhibit.aiResponse}</p>
        </div>
        <div className="exhibit-footer flex justify-between items-center text-xs text-gray-500">
          <span className="exhibit-date">
            {formattedDate}
          </span>
          <div className="resonance-info flex items-center gap-3">
            <span className="resonance-count flex items-center gap-1">❤️ {exhibit.resonanceCount}</span>
            <button 
              className="resonance-btn bg-purple-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-purple-700 transition-all duration-300 hover:translate-y-[-2px]"
              onClick={onResonanceClick}
            >
              发送共鸣
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

export default ExhibitCard;