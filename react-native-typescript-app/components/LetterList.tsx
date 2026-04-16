import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

interface Letter {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  scheduledAt: string;
  isPublic: boolean;
}

type RootStackParamList = {
  Home: undefined;
  LetterList: undefined;
  CreateLetter: undefined;
  LetterDetail: { id: string };
};

type LetterListNavigationProp = NativeStackNavigationProp<RootStackParamList, 'LetterList'>;

const LetterList: React.FC = () => {
  const navigation = useNavigation<LetterListNavigationProp>();
  const [letters, setLetters] = useState<Letter[]>([]);

  // 模拟数据
  useEffect(() => {
    const mockLetters: Letter[] = [
      {
        id: '1',
        title: '致未来的自己',
        content: '希望你现在过得很好，已经实现了自己的梦想...',
        createdAt: '2026-04-10T10:00:00',
        scheduledAt: '2026-12-31T23:59:59',
        isPublic: false,
      },
      {
        id: '2',
        title: '给最好的朋友',
        content: '谢谢你一直以来的支持和陪伴...',
        createdAt: '2026-04-05T15:30:00',
        scheduledAt: '2026-07-01T00:00:00',
        isPublic: true,
      },
    ];
    setLetters(mockLetters);
  }, []);

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.createBtn}
        onPress={() => navigation.navigate('CreateLetter')}
      >
        <Text style={styles.createBtnText}>创建信笺</Text>
      </TouchableOpacity>

      {letters.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>还没有信笺</Text>
        </View>
      ) : (
        <ScrollView style={styles.lettersContainer}>
          {letters.map(letter => (
            <TouchableOpacity 
              key={letter.id}
              style={styles.letterCard}
              onPress={() => navigation.navigate('LetterDetail', { id: letter.id })}
            >
              <Text style={styles.letterTitle}>{letter.title}</Text>
              <Text style={styles.letterContent} numberOfLines={2}>{letter.content}</Text>
              <View style={styles.letterFooter}>
                <Text style={styles.letterDate}>
                  计划发送：{new Date(letter.scheduledAt).toLocaleString()}
                </Text>
                {letter.isPublic && (
                  <View style={styles.publicBadge}>
                    <Text style={styles.publicBadgeText}>公开</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  createBtn: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: 'flex-end',
    margin: 16,
  },
  createBtnText: {
    color: 'white',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  lettersContainer: {
    flex: 1,
    padding: 16,
  },
  letterCard: {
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
  letterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  letterContent: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  letterFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  letterDate: {
    fontSize: 12,
    color: '#999',
  },
  publicBadge: {
    backgroundColor: '#e3f2fd',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  publicBadgeText: {
    fontSize: 12,
    color: '#1976d2',
  },
});

export default LetterList;
