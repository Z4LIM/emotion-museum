// 徽章类型定义
export interface BadgeLevel {
  level: number; // 1-4
  name: string; // 初学者、进阶者、专家、大师
  icon: string; // 铜、银、金、钻石
  condition: string; // 解锁条件描述
  target: number; // 目标值
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  category: 'emotion_type' | 'emotion_pattern' | 'depth' | 'consistency' | 'growth' | 'community' | 'web3';
  emoji: string;
  levels: BadgeLevel[];
}

// 用户徽章状态
export interface UserBadge {
  badgeId: string;
  currentLevel: number;
  progress: number;
  unlockedAt?: Date;
  isUnlocked: boolean;
  version?: number;
}

// 徽章事件类型
export type BadgeEventType = 'emotion_record' | 'emotion_type' | 'reflection' | 'resonance_sent' | 'resonance_received' | 'nft_mint' | 'streak';

// 徽章事件
export interface BadgeEvent {
  type: BadgeEventType;
  userId: string;
  data: any;
  timestamp: Date;
}

// 徽章数据
export const badges: Badge[] = [
  // 情绪类型徽章
  {
    id: 'happy_collector',
    name: '快乐收藏家',
    description: '收集生活中的美好瞬间',
    category: 'emotion_type',
    emoji: '😊',
    levels: [
      { level: 1, name: '初学者', icon: '🟣', condition: '记录10次快乐情绪', target: 10 },
      { level: 2, name: '进阶者', icon: '🟢', condition: '记录50次快乐情绪', target: 50 },
      { level: 3, name: '专家', icon: '🟡', condition: '记录200次快乐情绪', target: 200 },
      { level: 4, name: '大师', icon: '🔴', condition: '记录500次快乐情绪', target: 500 }
    ]
  },
  {
    id: 'sad_recorder',
    name: '悲伤记录者',
    description: '勇敢面对内心的脆弱',
    category: 'emotion_type',
    emoji: '😢',
    levels: [
      { level: 1, name: '初学者', icon: '🟣', condition: '记录10次悲伤情绪', target: 10 },
      { level: 2, name: '进阶者', icon: '🟢', condition: '记录50次悲伤情绪', target: 50 },
      { level: 3, name: '专家', icon: '🟡', condition: '记录200次悲伤情绪', target: 200 },
      { level: 4, name: '大师', icon: '🔴', condition: '记录500次悲伤情绪', target: 500 }
    ]
  },
  {
    id: 'anger_manager',
    name: '愤怒管理者',
    description: '学会观察和记录愤怒',
    category: 'emotion_type',
    emoji: '😠',
    levels: [
      { level: 1, name: '初学者', icon: '🟣', condition: '记录10次愤怒情绪', target: 10 },
      { level: 2, name: '进阶者', icon: '🟢', condition: '记录50次愤怒情绪', target: 50 },
      { level: 3, name: '专家', icon: '🟡', condition: '记录200次愤怒情绪', target: 200 },
      { level: 4, name: '大师', icon: '🔴', condition: '记录500次愤怒情绪', target: 500 }
    ]
  },
  // 坚持记录徽章
  {
    id: 'streak_7',
    name: '开始之旅',
    description: '踏上情绪探索的旅程',
    category: 'consistency',
    emoji: '🚩',
    levels: [
      { level: 1, name: '初学者', icon: '🟣', condition: '连续记录7天', target: 7 },
      { level: 2, name: '进阶者', icon: '🟢', condition: '连续记录14天', target: 14 },
      { level: 3, name: '专家', icon: '🟡', condition: '连续记录21天', target: 21 },
      { level: 4, name: '大师', icon: '🔴', condition: '连续记录30天', target: 30 }
    ]
  },
  {
    id: 'streak_30',
    name: '月度达人',
    description: '养成记录的好习惯',
    category: 'consistency',
    emoji: '📅',
    levels: [
      { level: 1, name: '初学者', icon: '🟣', condition: '连续记录30天', target: 30 },
      { level: 2, name: '进阶者', icon: '🟢', condition: '连续记录60天', target: 60 },
      { level: 3, name: '专家', icon: '🟡', condition: '连续记录90天', target: 90 },
      { level: 4, name: '大师', icon: '🔴', condition: '连续记录180天', target: 180 }
    ]
  },
  // 情绪深度徽章
  {
    id: 'depth_writer',
    name: '深度表达者',
    description: '善于用文字表达内心',
    category: 'depth',
    emoji: '✍️',
    levels: [
      { level: 1, name: '初学者', icon: '🟣', condition: '10次记录超过200字', target: 10 },
      { level: 2, name: '进阶者', icon: '🟢', condition: '50次记录超过300字', target: 50 },
      { level: 3, name: '专家', icon: '🟡', condition: '100次记录包含具体细节和感受', target: 100 },
      { level: 4, name: '大师', icon: '🔴', condition: '50次记录包含自我反思', target: 50 }
    ]
  },
  // 成长反思徽章
  {
    id: 'reflection_master',
    name: '反思大师',
    description: '善于从情绪中获得智慧',
    category: 'growth',
    emoji: '📖',
    levels: [
      { level: 1, name: '初学者', icon: '🟣', condition: '添加10个成长标记', target: 10 },
      { level: 2, name: '进阶者', icon: '🟢', condition: '添加50个成长标记', target: 50 },
      { level: 3, name: '专家', icon: '🟡', condition: '完成10次情绪告别仪式', target: 10 },
      { level: 4, name: '大师', icon: '🔴', condition: '创作5个成长故事', target: 5 }
    ]
  },
  // 社区互动徽章
  {
    id: 'warmth_giver',
    name: '温暖传递者',
    description: '开始传递温暖',
    category: 'community',
    emoji: '💌',
    levels: [
      { level: 1, name: '初学者', icon: '🟣', condition: '发送20次共鸣', target: 20 },
      { level: 2, name: '进阶者', icon: '🟢', condition: '发送50次共鸣', target: 50 },
      { level: 3, name: '专家', icon: '🟡', condition: '发送100次共鸣', target: 100 },
      { level: 4, name: '大师', icon: '🔴', condition: '发送200次共鸣', target: 200 }
    ]
  },
  // Web3徽章
  {
    id: 'nft_minter',
    name: '链上初体验',
    description: '开启Web3情绪之旅',
    category: 'web3',
    emoji: '🔗',
    levels: [
      { level: 1, name: '初学者', icon: '🟣', condition: '铸造第一个NFT', target: 1 },
      { level: 2, name: '进阶者', icon: '🟢', condition: '完成1次批量铸造', target: 1 },
      { level: 3, name: '专家', icon: '🟡', condition: '铸造10个情绪NFT', target: 10 },
      { level: 4, name: '大师', icon: '🔴', condition: '在3个不同网络铸造NFT', target: 3 }
    ]
  }
];

// 徽章分类信息
export const badgeCategories = [
  { id: 'emotion_type', name: '情绪类型', emoji: '🎭' },
  { id: 'emotion_pattern', name: '情绪模式', emoji: '🔄' },
  { id: 'depth', name: '情绪深度', emoji: '🌟' },
  { id: 'consistency', name: '坚持记录', emoji: '📅' },
  { id: 'growth', name: '成长反思', emoji: '🌱' },
  { id: 'community', name: '社区互动', emoji: '👥' },
  { id: 'web3', name: 'Web3', emoji: '🔗' }
];
