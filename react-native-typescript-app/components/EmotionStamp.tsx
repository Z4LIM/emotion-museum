import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';

interface EmotionStamp {
  id: string;
  name: string;
  description: string;
  image: string;
  emotion: string;
}

const EmotionStamp: React.FC = () => {
  const [selectedEmotion, setSelectedEmotion] = useState<string>('all');

  // 模拟数据
  const stamps: EmotionStamp[] = [
    {
      id: '1',
      name: '快乐',
      description: '记录快乐时刻',
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=happy%20emotion%20stamp%20with%20bright%20colors&image_size=square',
      emotion: '快乐',
    },
    {
      id: '2',
      name: '悲伤',
      description: '记录悲伤时刻',
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sad%20emotion%20stamp%20with%20blue%20tones&image_size=square',
      emotion: '悲伤',
    },
    {
      id: '3',
      name: '焦虑',
      description: '记录焦虑时刻',
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=anxious%20emotion%20stamp%20with%20purple%20tones&image_size=square',
      emotion: '焦虑',
    },
    {
      id: '4',
      name: '平静',
      description: '记录平静时刻',
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=calm%20emotion%20stamp%20with%20green%20tones&image_size=square',
      emotion: '平静',
    },
  ];

  const emotions = ['all', '快乐', '悲伤', '焦虑', '平静'];

  const filteredStamps = selectedEmotion === 'all' 
    ? stamps 
    : stamps.filter(stamp => stamp.emotion === selectedEmotion);

  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.emotionContainer}
      >
        {emotions.map(emotion => (
          <TouchableOpacity 
            key={emotion}
            style={[styles.emotionBtn, selectedEmotion === emotion && styles.activeEmotionBtn]}
            onPress={() => setSelectedEmotion(emotion)}
          >
            <Text style={[styles.emotionBtnText, selectedEmotion === emotion && styles.activeEmotionBtnText]}>
              {emotion === 'all' ? '全部' : emotion}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.stampsContainer}>
        {filteredStamps.map(stamp => (
          <View key={stamp.id} style={styles.stampCard}>
            <View style={styles.stampImageContainer}>
              <Text style={styles.stampName}>{stamp.name}</Text>
            </View>
            <Text style={styles.stampDescription}>{stamp.description}</Text>
            <TouchableOpacity style={styles.collectBtn}>
              <Text style={styles.collectBtnText}>收藏</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emotionContainer: {
    marginBottom: 16,
  },
  emotionBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: '#e9ecef',
  },
  activeEmotionBtn: {
    backgroundColor: '#007bff',
  },
  emotionBtnText: {
    fontSize: 14,
    color: '#666',
  },
  activeEmotionBtnText: {
    color: 'white',
    fontWeight: '600',
  },
  stampsContainer: {
    flex: 1,
  },
  stampCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  stampImageContainer: {
    height: 150,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  stampName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  stampDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  collectBtn: {
    backgroundColor: '#007bff',
    paddingVertical: 8,
    borderRadius: 4,
    alignItems: 'center',
  },
  collectBtnText: {
    color: 'white',
    fontWeight: '600',
  },
});

export default EmotionStamp;
