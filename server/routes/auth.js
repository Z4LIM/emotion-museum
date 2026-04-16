const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// 注册路由
router.post('/register', 
  async (req, res) => {
    // 检查必要字段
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
    
    // 使用User模型的密码强度验证
    const passwordValidation = User.validatePasswordStrength(password);
    if (!passwordValidation.valid) {
      errors.push({ msg: passwordValidation.message });
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0].msg });
    }

    try {
      // 检查用户是否已存在
      let user = await User.findOne({ email });
      if (user) {
        return res.status(400).json({ error: '用户已存在' });
      }

      // 创建新用户
      user = new User({
        name,
        email,
        password
      });
      
      await user.save();

      // 生成 JWT 令牌
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

      res.json({ 
        token, 
        user: user.getInfo()
      });
    } catch (err) {
      console.error(err.message);
      res.status(500).send('服务器错误');
    }
  }
);

// 登录路由
router.post('/login', 
  async (req, res) => {
    const { email, password } = req.body;

    // 检查必要字段
    if (!email || !password) {
      return res.status(400).json({ error: '请提供邮箱和密码' });
    }

    try {
      // 查找用户
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ error: '邮箱或密码错误' });
      }

      // 检查账户是否被锁定
      if (user.isLocked()) {
        return res.status(400).json({ error: '账户已被锁定，请稍后再试' });
      }

      // 验证密码
      await user.matchPassword(password);

      // 生成 JWT 令牌
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

      res.json({ 
        token, 
        user: user.getInfo()
      });
    } catch (err) {
      console.error(err.message);
      if (err.message === '密码错误') {
        return res.status(400).json({ error: '邮箱或密码错误' });
      }
      if (err.message === '账户已被锁定，请稍后再试') {
        return res.status(400).json({ error: err.message });
      }
      res.status(500).json({ error: '服务器错误' });
    }
  }
);

module.exports = router;