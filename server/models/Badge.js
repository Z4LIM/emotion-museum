const mongoose = require('mongoose');

const BadgeSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  badgeId: {
    type: String,
    required: true
  },
  currentLevel: {
    type: Number,
    default: 0,
    min: 0
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  isUnlocked: {
    type: Boolean,
    default: false
  },
  unlockedAt: {
    type: Date
  },
  version: {
    type: Number,
    default: 1
  }
}, {
  timestamps: true,
  versionKey: 'version' // 启用乐观锁，使用version字段作为版本控制
});

// 复合索引，确保每个用户的每个徽章只有一条记录
BadgeSchema.index({ userId: 1, badgeId: 1 }, { unique: true });

// 自动设置解锁时间
BadgeSchema.pre('save', function(next) {
  // 当徽章从锁定变为解锁时，自动设置解锁时间
  if (this.isUnlocked && !this.unlockedAt) {
    this.unlockedAt = new Date();
  }
  
  next();
});

const Badge = mongoose.model('Badge', BadgeSchema);

module.exports = Badge;