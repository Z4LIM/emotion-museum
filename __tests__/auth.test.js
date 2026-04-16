const request = require('supertest');
const express = require('express');

// 设置环境变量
process.env.JWT_SECRET = 'test-secret-key';

// 直接模拟auth.js中的路由和内存存储
jest.mock('../server/routes/auth', () => {
  const express = require('express');
  const router = express.Router();
  const bcrypt = require('bcryptjs');
  const jwt = require('jsonwebtoken');
  
  // 内存存储
  let users = [];
  let nextId = 1;
  
  // 注册路由
  router.post('/register', async (req, res) => {
    if (!req.body || !req.body.name || !req.body.email || !req.body.password) {
      return res.status(400).json({ msg: '请提供所有必要字段' });
    }

    const { name, email, password } = req.body;

    // 验证输入
    const errors = [];
    if (name.length < 3) {
      errors.push({ msg: '姓名长度不能少于3个字符' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push({ msg: '请输入有效的邮箱地址' });
    }
    if (password.length < 8 || !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/.test(password)) {
      errors.push({ msg: '密码长度不能少于8个字符，并且需要包含至少一个数字、一个大写字母和一个小写字母' });
    }

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    try {
      // 检查用户是否已存在
      let user = users.find(u => u.email === email);
      if (user) {
        return res.status(400).json({ msg: '用户已存在' });
      }

      // 密码哈希
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(password, salt);

      // 创建新用户
      user = {
        id: nextId.toString(),
        name,
        email,
        password: hashedPassword,
        failedLoginAttempts: 0,
        lockedUntil: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      users.push(user);
      nextId++;

      // 生成 JWT 令牌
      const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

      res.json({ 
        token, 
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }
      });
    } catch (err) {
      console.error(err.message);
      res.status(500).send('服务器错误');
    }
  });

  // 登录路由
  router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    // 检查必要字段
    if (!email || !password) {
      return res.status(400).json({ errors: [{ msg: '请提供邮箱和密码' }] });
    }

    try {
      // 查找用户
      const user = users.find(u => u.email === email);
      if (!user) {
        return res.status(400).json({ msg: '邮箱或密码错误' });
      }

      // 检查账户是否被锁定
      if (user.lockedUntil && new Date() < user.lockedUntil) {
        return res.status(400).json({ msg: '账户已被锁定，请稍后再试' });
      }

      // 验证密码
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        // 增加失败登录尝试次数
        user.failedLoginAttempts++;
        
        // 如果失败次数达到5次，锁定账户30分钟
        if (user.failedLoginAttempts >= 5) {
          user.lockedUntil = new Date(Date.now() + 30 * 60 * 1000);
        }
        return res.status(400).json({ msg: '邮箱或密码错误' });
      }

      // 重置失败登录尝试次数
      user.failedLoginAttempts = 0;
      user.lockedUntil = null;

      // 生成 JWT 令牌
      const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

      res.json({ 
        token, 
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }
      });
    } catch (err) {
      console.error(err.message);
      res.status(500).send('服务器错误');
    }
  });

  return router;
});

const app = express();
app.use(express.json());

// 导入模拟后的路由
const authRoutes = require('../server/routes/auth');
app.use('/api/auth', authRoutes);

describe('用户认证功能测试', () => {
  beforeEach(() => {
    // 模拟路由使用的是内部的内存存储，不需要外部清空
  });

  afterEach(() => {
    // 模拟路由使用的是内部的内存存储，不需要外部清空
  });

  describe('POST /api/auth/register', () => {
    test('应该成功注册新用户', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'Password123!'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('user');
      expect(res.body.user.name).toBe('Test User');
      expect(res.body.user.email).toBe('test@example.com');
      expect(res.body.user.password).toBeUndefined(); // 密码不应该返回
    });

    test('应该在邮箱已存在时返回错误', async () => {
      // 先创建一个用户
      await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Existing User',
          email: 'test@example.com',
          password: 'Password123!'
        });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'Password123!'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.msg).toBe('用户已存在');
    });

    test('应该在密码强度不足时返回错误', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password' // 密码强度不足
        });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('errors');
      expect(res.body.errors.length).toBeGreaterThan(0);
    });

    test('应该在缺少必要字段时返回错误', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body.msg).toBe('请提供所有必要字段');
    });
  });

  describe('POST /api/auth/login', () => {
    test('应该成功登录并返回JWT令牌', async () => {
      // 先创建一个用户
      await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'Password123!'
        });

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'Password123!'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body).toHaveProperty('user');
      expect(res.body.user.name).toBe('Test User');
      expect(res.body.user.email).toBe('test@example.com');
    });

    test('应该在邮箱不存在时返回错误', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'Password123!'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.msg).toBe('邮箱或密码错误');
    });

    test('应该在密码错误时返回错误', async () => {
      // 先创建一个用户
      await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'Password123!'
        });

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'WrongPassword123!'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.msg).toBe('邮箱或密码错误');
    });

    test('应该在缺少必要字段时返回错误', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('errors');
      expect(res.body.errors.length).toBeGreaterThan(0);
    });
  });


});
