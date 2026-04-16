import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native';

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

interface ExhibitCardProps {
  exhibit: EmotionExhibit;
  onResonanceClick: () => void;
}

const ExhibitCard: React.FC<ExhibitCardProps> = ({ exhibit, onResonanceClick }) => {
  return (
    <View style={styles.card}>
      <Image source={{ uri: exhibit.image }} style={styles.image} />
      <View style={styles.content}>
        <Text style={styles.exhibitContent}>{exhibit.content}</Text>
        <View style={styles.tagsContainer}>
          {exhibit.emotionTags.map(tag => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
        <View style={styles.footer}>
          <Text style={styles.date}>{new Date(exhibit.createdAt).toLocaleString()}</Text>
          <TouchableOpacity 
            style={styles.resonanceBtn}
            onPress={onResonanceClick}
          >
            <Text style={styles.resonanceBtnText}>共鸣 ({exhibit.resonanceCount})</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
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
  image: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  content: {
    padding: 16,
  },
  exhibitContent: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#e3f2fd',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 12,
    color: '#1976d2',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 12,
    color: '#666',
  },
  resonanceBtn: {
    backgroundColor: '#007bff',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  resonanceBtnText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default ExhibitCard;
