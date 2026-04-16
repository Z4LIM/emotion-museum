const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const NodeCache = require('node-cache');
const mongoose = require('mongoose');
const Letter = require('./models/Letter');
const { errorHandler } = require('./utils/retry');

// 加载环境变量
dotenv.config();

// 验证关键环境变量
const validateEnvVars = () => {
  const requiredVars = ['JWT_SECRET', 'MONGO_URI'];
  const missingVars = [];
  
  requiredVars.forEach(varName => {
    if (!process.env[varName]) {
      missingVars.push(varName);
    }
  });
  
  if (missingVars.length > 0) {
    console.error(`错误: 缺少必要的环境变量: ${missingVars.join(', ')}`);
    console.error('请在.env文件中设置这些环境变量');
    process.exit(1);
  }
  
  // 验证JWT_SECRET长度
  if (process.env.JWT_SECRET.length < 32) {
    console.warn('警告: JWT_SECRET长度不足32字符，建议使用更长的密钥以提高安全性');
  }
  
  console.log('环境变量验证通过');
};

// 执行环境变量验证
validateEnvVars();

// 连接MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB 连接成功');
    return true;
  } catch (error) {
    console.error('MongoDB 连接失败:', error);
    console.warn('服务器将继续运行，但某些功能可能不可用');
    return false;
  }
};

// 调用数据库连接
connectDB();

const app = express();

// 增强CORS配置
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token']
}));

// 请求大小限制，防止DoS攻击
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 安全中间件 - 添加安全头
app.use((req, res, next) => {
  // 内容安全策略
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;");
  // XSS防护
  res.setHeader('X-XSS-Protection', '1; mode=block');
  // 防止MIME类型嗅探
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // 防止点击劫持
  res.setHeader('X-Frame-Options', 'DENY');
  // 严格传输安全（仅在HTTPS环境下启用）
  if (req.secure || process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  // Referrer策略
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// 安全的Cookie设置
app.use((req, res, next) => {
  // 确保Cookie使用安全设置
  res.cookie('session', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0
  });
  next();
});

// 请求日志记录（可选，用于安全审计）
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - ${req.ip}`);
  next();
});

// 暂时禁用速率限制，用于测试
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 每个IP在windowMs时间内最多100个请求
  standardHeaders: true,
  legacyHeaders: false,
  message: { msg: '请求过于频繁，请稍后再试' }
}));

// 初始化缓存，缓存过期时间为5分钟，设置检查周期
const cache = new NodeCache({ 
  stdTTL: 300, 
  checkperiod: 60,
  useClones: false // 提高性能，不使用克隆
});

// 将缓存实例添加到请求对象中，以便在路由中使用
app.use((req, res, next) => {
  req.cache = cache;
  next();
});

// 导入路由
const authRoutes = require('./routes/auth');
const letterRoutes = require('./routes/letters');
const nftRoutes = require('./routes/nft');
const badgeRoutes = require('./routes/badges');
app.use('/api/auth', authRoutes);
app.use('/api/letters', letterRoutes);
app.use('/api/nft', nftRoutes);
app.use('/api/badges', badgeRoutes);

// 定时检查信笺状态（每1分钟）
setInterval(async () => {
  try {
    console.log('开始检查信笺状态...');
    const now = new Date();
    
    // 使用MongoDB的批量更新，提高性能
    const result = await Letter.updateMany(
      { 
        status: 'pending', 
        receiveTime: { $lte: now } 
      },
      { 
        $set: { 
          status: 'delivered' 
        } 
      }
    );
    
    if (result.modifiedCount === 0) {
      console.log('没有需要送达的信笺');
      return;
    }
    
    console.log(`成功送达 ${result.modifiedCount} 封信笺`);
    
    // 清除相关缓存
    // 注意：这里无法直接清除具体的缓存键，因为不知道具体的用户
    // 在实际应用中，可以考虑使用Redis的发布/订阅机制来通知缓存失效
    
    console.log('信笺状态检查完成');
  } catch (err) {
    console.error('检查信笺状态时出错:', err.message);
    console.error(err.stack);
  }
}, 60000); // 1分钟检查一次

// 错误处理中间件
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});