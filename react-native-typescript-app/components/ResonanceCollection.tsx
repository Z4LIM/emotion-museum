import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';

interface ResonanceItem {
  id: string;
  exhibitId: string;
  exhibitContent: string;
  resonanceMessage: string;
  createdAt: string;
}

const ResonanceCollection: React.FC = () => {
  const [resonances, setResonances] = useState<ResonanceItem[]>([]);

  // 模拟数据
  useEffect(() => {
    const mockResonances: ResonanceItem[] = [
      {
        id: '1',
        exhibitId: '1',
        exhibitContent: '今天工作压力很大，感觉喘不过气来。但是我知道这只是暂时的，明天会更好。',
        resonanceMessage: '我也有过类似的感受，坚持下去，明天一定会更好！',
        createdAt: '2026-04-15T11:00:00',
      },
      {
        id: '2',
        exhibitId: '2',
        exhibitContent: '和朋友聚会很开心，感觉生活充满了希望。',
        resonanceMessage: '看到你这么开心，我也感到很高兴！',
        createdAt: '2026-04-14T19:00:00',
      },
    ];
    setResonances(mockResonances);
  }, []);

  if (resonances.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>还没有共鸣收藏</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {resonances.map(resonance => (
        <View key={resonance.id} style={styles.item}>
          <Text style={styles.exhibitContent}>{resonance.exhibitContent}</Text>
          <View style={styles.resonanceContainer}>
            <Text style={styles.resonanceLabel}>我的共鸣：</Text>
            <Text style={styles.resonanceMessage}>{resonance.resonanceMessage}</Text>
          </View>
          <Text style={styles.date}>{new Date(resonance.createdAt).toLocaleString()}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  item: {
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
  exhibitContent: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
    marginBottom: 12,
  },
  resonanceContainer: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  resonanceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  resonanceMessage: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
  },
  date: {
    fontSize: 12,
    color: '#666',
  },
});

export default ResonanceCollection;
