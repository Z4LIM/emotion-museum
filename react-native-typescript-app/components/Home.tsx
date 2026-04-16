import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import PublicWall from './PublicWall';
import ResonanceCollection from './ResonanceCollection';
import EmotionStamp from './EmotionStamp';
import BadgeWall from './BadgeWall';
import BadgeTest from './BadgeTest';

const Home: React.FC = () => {
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState<'public' | 'collection' | 'stamp' | 'badges' | 'test'>('public');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>情绪博物馆</Text>
        <Text style={styles.subtitle}>在真实中成长，在尊重中自由</Text>
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.navContainer}
      >
        <TouchableOpacity 
          style={[styles.navBtn, activeTab === 'public' && styles.activeNavBtn]}
          onPress={() => setActiveTab('public')}
        >
          <Text style={[styles.navBtnText, activeTab === 'public' && styles.activeNavBtnText]}>
            公开展品
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.navBtn, activeTab === 'collection' && styles.activeNavBtn]}
          onPress={() => setActiveTab('collection')}
        >
          <Text style={[styles.navBtnText, activeTab === 'collection' && styles.activeNavBtnText]}>
            共鸣收藏
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.navBtn, activeTab === 'stamp' && styles.activeNavBtn]}
          onPress={() => setActiveTab('stamp')}
        >
          <Text style={[styles.navBtnText, activeTab === 'stamp' && styles.activeNavBtnText]}>
            情绪邮票
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.navBtn, activeTab === 'badges' && styles.activeNavBtn]}
          onPress={() => setActiveTab('badges')}
        >
          <Text style={[styles.navBtnText, activeTab === 'badges' && styles.activeNavBtnText]}>
            我的徽章
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.navBtn, activeTab === 'test' && styles.activeNavBtn]}
          onPress={() => setActiveTab('test')}
        >
          <Text style={[styles.navBtnText, activeTab === 'test' && styles.activeNavBtnText]}>
            徽章测试
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.navBtn}
          onPress={() => navigation.navigate('NFTGallery')}
        >
          <Text style={styles.navBtnText}>
            NFT画廊
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.content}>
        {activeTab === 'public' && <PublicWall />}
        {activeTab === 'collection' && <ResonanceCollection />}
        {activeTab === 'stamp' && <EmotionStamp />}
        {activeTab === 'badges' && <BadgeWall />}
        {activeTab === 'test' && <BadgeTest />}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2026 情绪博物馆 - 让每一份情绪都值得被看见</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  navContainer: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  navBtn: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginHorizontal: 5,
  },
  activeNavBtn: {
    borderBottomWidth: 2,
    borderBottomColor: '#007bff',
  },
  navBtnText: {
    fontSize: 14,
    color: '#666',
  },
  activeNavBtnText: {
    color: '#007bff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    backgroundColor: 'white',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
  },
});

export default Home;
