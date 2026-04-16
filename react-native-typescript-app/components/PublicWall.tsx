import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import ExhibitCard from './ExhibitCard';
import ResonanceModal from './ResonanceModal';

interface EmotionExhibit {
  id: string;
  content: string;
  emotionTags: string[];
  intensity: number;
  aiResponse: string;
  createdAt: string;
  isPublic: boolean;
  resonanceCount: number;
  image: string;
}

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

  const handleResonanceClick = (exhibit: EmotionExhibit) => {
    setSelectedExhibit(exhibit);
    setShowModal(true);
  };

  const handleResonanceSent = () => {
    if (selectedExhibit) {
      setExhibits(prev => prev.map(exhibit => 
        exhibit.id === selectedExhibit.id 
          ? { ...exhibit, resonanceCount: exhibit.resonanceCount + 1 }
          : exhibit
      ));
    }
    setShowModal(false);
  };

  const filteredExhibits = filter === 'all' 
    ? exhibits 
    : exhibits.filter(exhibit => exhibit.emotionTags.includes(filter));

  const uniqueTags = Array.from(new Set(exhibits.flatMap(exhibit => exhibit.emotionTags)));

  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
      >
        <TouchableOpacity 
          style={[styles.filterBtn, filter === 'all' && styles.activeFilterBtn]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterBtnText, filter === 'all' && styles.activeFilterBtnText]}>
            全部
          </Text>
        </TouchableOpacity>
        {uniqueTags.map(tag => (
          <TouchableOpacity 
            key={tag}
            style={[styles.filterBtn, filter === tag && styles.activeFilterBtn]}
            onPress={() => setFilter(tag)}
          >
            <Text style={[styles.filterBtnText, filter === tag && styles.activeFilterBtnText]}>
              {tag}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.exhibitsContainer}>
        {filteredExhibits.map(exhibit => (
          <ExhibitCard 
            key={exhibit.id} 
            exhibit={exhibit} 
            onResonanceClick={() => handleResonanceClick(exhibit)}
          />
        ))}
      </ScrollView>

      {showModal && selectedExhibit && (
        <ResonanceModal 
          exhibit={selectedExhibit} 
          onClose={() => setShowModal(false)}
          onResonanceSent={handleResonanceSent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: '#e9ecef',
  },
  activeFilterBtn: {
    backgroundColor: '#007bff',
  },
  filterBtnText: {
    fontSize: 14,
    color: '#666',
  },
  activeFilterBtnText: {
    color: 'white',
    fontWeight: '600',
  },
  exhibitsContainer: {
    flex: 1,
  },
});

export default PublicWall;
