const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minlength: 3
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    validate: {
      validator: function(v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      },
      message: '请输入有效的邮箱地址'
    }
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  failedLoginAttempts: {
    type: Number,
    default: 0
  },
  lockedUntil: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// 密码哈希中间件
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  // 验证密码强度
  const passwordValidation = User.validatePasswordStrength(this.password);
  if (!passwordValidation.valid) {
    return next(new Error(passwordValidation.message));
  }
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// 验证密码强度
userSchema.statics.validatePasswordStrength = function(password) {
  // 检查密码是否存在
  if (!password || typeof password !== 'string') {
    return { valid: false, message: '密码不能为空' };
  }
  // 密码长度至少8个字符
  if (password.length < 8) {
    return { valid: false, message: '密码长度至少8个字符' };
  }
  // 包含至少一个数字
  if (!/\d/.test(password)) {
    return { valid: false, message: '密码必须包含至少一个数字' };
  }
  // 包含至少一个大写字母
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: '密码必须包含至少一个大写字母' };
  }
  // 包含至少一个小写字母
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: '密码必须包含至少一个小写字母' };
  }
  return { valid: true };
};

// 密码验证方法
userSchema.methods.matchPassword = async function(password) {
  // 检查账户是否被锁定
  if (this.isLocked()) {
    throw new Error('账户已被锁定，请稍后再试');
  }
  
  const isMatch = await bcrypt.compare(password, this.password);
  if (!isMatch) {
    // 增加失败登录尝试次数
    this.failedLoginAttempts++;
    
    // 如果失败次数达到5次，锁定账户30分钟
    if (this.failedLoginAttempts >= 5) {
      this.lockedUntil = new Date(Date.now() + 30 * 60 * 1000);
    }
    await this.save();
    throw new Error('密码错误');
  }
  
  // 重置失败登录尝试次数
  this.failedLoginAttempts = 0;
  this.lockedUntil = null;
  await this.save();
  return true;
};

// 检查账户是否被锁定
userSchema.methods.isLocked = function() {
  return this.lockedUntil && new Date() < this.lockedUntil;
};

// 获取用户信息
userSchema.methods.getInfo = function() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

const User = mongoose.model('User', userSchema);

module.exports = User;