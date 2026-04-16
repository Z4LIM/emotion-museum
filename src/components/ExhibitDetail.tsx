import React, { useState, useEffect } from 'react';

interface GrowthMarker {
  id: string;
  text: string;
  timestamp: Date;
}

interface Exhibit {
  id: string;
  title: string;
  description: string;
  image: string;
  growthMarkers: GrowthMarker[];
}

const ExhibitDetail: React.FC = () => {
  const [exhibit, setExhibit] = useState<Exhibit>({
    id: '1',
    title: '情绪的色彩',
    description: '这是一件关于情绪表达的艺术作品，通过色彩的变化展现了人类复杂的情感世界。作品采用了抽象的表现手法，让观者能够通过自己的感受解读其中的意义。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=abstract%20emotional%20art%20with%20colorful%20swirls%20and%20shapes&image_size=landscape_16_9',
    growthMarkers: []
  });
  
  const [newMarker, setNewMarker] = useState('');
  
  const handleAddMarker = () => {
    if (newMarker.trim()) {
      const marker: GrowthMarker = {
        id: Date.now().toString(),
        text: newMarker,
        timestamp: new Date()
      };
      
      setExhibit(prev => ({
        ...prev,
        growthMarkers: [...prev.growthMarkers, marker]
      }));
      
      setNewMarker('');
    }
  };
  
  return (
    <div className="exhibit-detail">
      <div className="container">
        <div className="back-button">
          <button className="btn">返回</button>
        </div>
        
        <div className="exhibit-header">
          <h1>{exhibit.title}</h1>
        </div>
        
        <div className="exhibit-content">
          <div className="exhibit-image">
            <img src={exhibit.image} alt={exhibit.title} />
          </div>
          
          <div className="exhibit-description">
            <p>{exhibit.description}</p>
          </div>
        </div>
        
        <div className="growth-markers-section">
          <h2>成长标记</h2>
          
          <div className="add-marker">
            <input 
              type="text" 
              placeholder="添加成长标记..." 
              value={newMarker}
              onChange={(e) => setNewMarker(e.target.value)}
            />
            <button className="btn" onClick={handleAddMarker}>添加</button>
          </div>
          
          <div className="markers-list">
            {exhibit.growthMarkers.length === 0 ? (
              <p className="no-markers">暂无成长标记，添加一个吧！</p>
            ) : (
              exhibit.growthMarkers.map(marker => (
                <div key={marker.id} className="marker-item">
                  <div className="marker-text">{marker.text}</div>
                  <div className="marker-time">
                    {new Date(marker.timestamp).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExhibitDetail;