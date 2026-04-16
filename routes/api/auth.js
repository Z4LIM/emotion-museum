const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../../models/User');
const jwt = require('jsonwebtoken');

// 注册
router.post('/register', 
  [
    body('name').trim().isLength({ min: 2 }).withMessage('姓名至少2个字符'),
    body('email').trim().isEmail().normalizeEmail().withMessage('请输入有效的邮箱'),
    body('password').isLength({ min: 6 }).withMessage('密码至少6个字符')
  ],
  async (req, res) => {
    // 检查验证错误
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password } = req.body;

    try {
      // 检查邮箱是否已存在
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: '邮箱已被注册' });
      }

      // 创建新用户
      const user = new User({ name, email, password });
      await user.save();

      // 生成JWT令牌
      const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (error) {
      res.status(500).json({ message: '服务器错误' });
    }
  }
);

// 登录
router.post('/login', 
  [
    body('email').trim().isEmail().normalizeEmail().withMessage('请输入有效的邮箱'),
    body('password').notEmpty().withMessage('密码不能为空')
  ],
  async (req, res) => {
    // 检查验证错误
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      // 查找用户
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ message: '邮箱或密码错误' });
      }

      // 验证密码
      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: '邮箱或密码错误' });
      }

      // 生成JWT令牌
      const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (error) {
      res.status(500).json({ message: '服务器错误' });
    }
  }
);

module.exports = router;