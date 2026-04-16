const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../../models/User');

// 获取当前用户信息
router.get('/me', async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新当前用户信息
router.put('/me', 
  [
    body('name').trim().isLength({ min: 2 }).withMessage('姓名至少2个字符'),
    body('email').trim().isEmail().normalizeEmail().withMessage('请输入有效的邮箱')
  ],
  async (req, res) => {
    // 检查验证错误
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const user = await User.findById(req.user.userId);
      
      // 更新用户信息
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      
      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();
      res.json({ id: updatedUser._id, name: updatedUser.name, email: updatedUser.email });
    } catch (error) {
      res.status(500).json({ message: '服务器错误' });
    }
  }
);

// 删除当前用户
router.delete('/me', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user.userId);
    res.json({ message: '用户删除成功' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;