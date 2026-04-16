import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, Image } from 'react-native';

interface Badge {
  id: string;
  name: string;
  description: string;
  image: string;
  isUnlocked: boolean;
  unlockedAt?: string;
}

const BadgeWall: React.FC = () => {
  const [badges, setBadges] = useState<Badge[]>([]);

  // 模拟数据
  useEffect(() => {
    const mockBadges: Badge[] = [
      {
        id: '1',
        name: '情绪探索者',
        description: '完成第一次情绪记录',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=emotion%20explorer%20badge%20with%20compass%20icon&image_size=square',
        isUnlocked: true,
        unlockedAt: '2026-04-10T10:00:00',
      },
      {
        id: '2',
        name: '共鸣达人',
        description: '发送5次共鸣',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=resonance%20master%20badge%20with%20heart%20icon&image_size=square',
        isUnlocked: true,
        unlockedAt: '2026-04-12T15:00:00',
      },
      {
        id: '3',
        name: '情绪收藏家',
        description: '收藏10个情绪邮票',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=emotion%20collector%20badge%20with%20collection%20icon&image_size=square',
        isUnlocked: false,
      },
      {
        id: '4',
        name: '连续记录者',
        description: '连续7天记录情绪',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=consistent%20recorder%20badge%20with%20calendar%20icon&image_size=square',
        isUnlocked: false,
      },
    ];
    setBadges(mockBadges);
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.badgeGrid}>
        {badges.map(badge => (
          <View 
            key={badge.id} 
            style={[
              styles.badgeCard, 
              !badge.isUnlocked && styles.lockedBadge
            ]}
          >
            <View style={styles.badgeImageContainer}>
              <Text style={styles.badgeName}>{badge.name}</Text>
            </View>
            <Text style={styles.badgeDescription}>{badge.description}</Text>
            {badge.isUnlocked && (
              <Text style={styles.unlockedDate}>
                解锁于：{new Date(badge.unlockedAt!).toLocaleString()}
              </Text>
            )}
            {!badge.isUnlocked && (
              <Text style={styles.lockedText}>未解锁</Text>
            )}
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  badgeCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  lockedBadge: {
    opacity: 0.6,
  },
  badgeImageContainer: {
    height: 100,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  badgeName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  badgeDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  unlockedDate: {
    fontSize: 10,
    color: '#999',
  },
  lockedText: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
  },
});

export default BadgeWall;
