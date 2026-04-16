const mongoose = require('mongoose');

const letterSchema = new mongoose.Schema({
  senderId: {
    type: String,
    required: true
  },
  receiverId: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 5000
  },
  sendTime: {
    type: Date,
    required: true
  },
  receiveTime: {
    type: Date,
    required: true,
    index: true // 添加时间索引，优化定时任务查询
  },
  status: {
    type: String,
    enum: ['pending', 'delivered', 'read', 'replied'],
    default: 'pending'
  },
  replyContent: {
    type: String,
    maxlength: 5000
  },
  replyTime: Date,
  readTime: Date
}, {
  timestamps: true
});



// 静态方法：查找用户的所有信笺
letterSchema.statics.findByUserId = async function(userId) {
  return await this.find({ 
    $or: [
      { senderId: userId },
      { receiverId: userId }
    ] 
  }).sort({ createdAt: -1 });
};

// 静态方法：查找用户收到的未读信笺
letterSchema.statics.findUnreadByUserId = async function(userId) {
  return await this.find({ 
    receiverId: userId, 
    status: 'delivered' 
  });
};

// 状态转换规则
const validTransitions = {
  pending: ['delivered'],
  delivered: ['read', 'replied'],
  read: ['replied'],
  replied: [] // 已回复的信笺不能再转换状态
};

// 实例方法：更新信笺状态
letterSchema.methods.updateStatus = async function(status) {
  // 验证状态转换是否合法
  if (!validTransitions[this.status] || !validTransitions[this.status].includes(status)) {
    throw new Error(`非法的状态转换: ${this.status} → ${status}`);
  }
  
  this.status = status;
  if (status === 'read') {
    this.readTime = new Date();
  }
  return await this.save();
};

// 实例方法：回复信笺
letterSchema.methods.reply = async function(replyContent) {
  // 验证状态转换是否合法
  if (!validTransitions[this.status] || !validTransitions[this.status].includes('replied')) {
    throw new Error(`只有已送达或已读的信笺才能回复`);
  }
  
  this.replyContent = replyContent;
  this.replyTime = new Date();
  this.status = 'replied';
  return await this.save();
};

const Letter = mongoose.model('Letter', letterSchema);

module.exports = Letter;