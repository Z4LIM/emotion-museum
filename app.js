const express = require('express');
const connectDB = require('./config/db');
require('dotenv').config();

// 连接数据库
connectDB();

const app = express();

// 中间件
app.use(express.json());

// 认证中间件
const auth = require('./middleware/auth');

// 路由
app.use('/api/auth', require('./routes/api/auth'));
app.use('/api/users', auth, require('./routes/api/users'));

// 根路由
app.get('/', (req, res) => {
  res.json({ message: 'Express + MongoDB 后端服务' });
});

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});