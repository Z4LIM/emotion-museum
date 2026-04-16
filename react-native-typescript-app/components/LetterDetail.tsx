import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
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

type LetterDetailRouteProp = RouteProp<RootStackParamList, 'LetterDetail'>;
type LetterDetailNavigationProp = NativeStackNavigationProp<RootStackParamList, 'LetterDetail'>;

const LetterDetail: React.FC = () => {
  const route = useRoute<LetterDetailRouteProp>();
  const navigation = useNavigation<LetterDetailNavigationProp>();
  const [letter, setLetter] = useState<Letter | null>(null);

  // 模拟数据
  useEffect(() => {
    const mockLetters: Letter[] = [
      {
        id: '1',
        title: '致未来的自己',
        content: '希望你现在过得很好，已经实现了自己的梦想。记得要保持乐观和积极的心态，无论遇到什么困难都要坚持下去。相信自己，你一定可以做到！',
        createdAt: '2026-04-10T10:00:00',
        scheduledAt: '2026-12-31T23:59:59',
        isPublic: false,
      },
      {
        id: '2',
        title: '给最好的朋友',
        content: '谢谢你一直以来的支持和陪伴。在我最困难的时候，你总是在我身边，给我鼓励和帮助。我很珍惜我们的友谊，希望我们可以一直保持联系，一起成长。',
        createdAt: '2026-04-05T15:30:00',
        scheduledAt: '2026-07-01T00:00:00',
        isPublic: true,
      },
    ];

    const foundLetter = mockLetters.find(l => l.id === route.params.id);
    setLetter(foundLetter || null);
  }, [route.params.id]);

  if (!letter) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>信笺不存在</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.letterContainer}>
        <Text style={styles.letterTitle}>{letter.title}</Text>
        <Text style={styles.letterContent}>{letter.content}</Text>
        <View style={styles.letterInfo}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>创建时间：</Text>
            <Text style={styles.infoValue}>{new Date(letter.createdAt).toLocaleString()}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>计划发送时间：</Text>
            <Text style={styles.infoValue}>{new Date(letter.scheduledAt).toLocaleString()}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>状态：</Text>
            <Text style={[styles.infoValue, letter.isPublic && styles.publicText]}>
              {letter.isPublic ? '公开' : '私密'}
            </Text>
          </View>
        </View>
        <TouchableOpacity 
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backBtnText}>返回</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
  },
  letterContainer: {
    padding: 16,
  },
  letterTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  letterContent: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    marginBottom: 24,
  },
  letterInfo: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  infoItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    width: 100,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  publicText: {
    color: '#1976d2',
  },
  backBtn: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  backBtnText: {
    color: 'white',
    fontWeight: '600',
  },
});

export default LetterDetail;
