const express = require('express');
const jwt = require('jsonwebtoken');
const Letter = require('../models/Letter');
const User = require('../models/User');

const router = express.Router();

const auth = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) {
    return res.status(401).json({ error: '无token，拒绝访问' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'token无效' });
  }
};

router.post('/create', 
  auth,
  async (req, res) => {
    try {
      const { receiverEmail, content, receiveTime } = req.body;

      if (!receiverEmail || !content || !receiveTime) {
        return res.status(400).json({ error: '请提供所有必要字段' });
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(receiverEmail)) {
        return res.status(400).json({ error: '请输入有效的邮箱地址' });
      }

      if (content.length === 0 || content.length > 5000) {
        return res.status(400).json({ error: '信笺内容不能为空且长度不能超过5000个字符' });
      }

      if (isNaN(new Date(receiveTime).getTime())) {
        return res.status(400).json({ error: '请输入有效的接收时间' });
      }

      let receiver = await User.findOne({ email: receiverEmail });
      if (!receiver) {
        return res.status(404).json({ error: '收件人不存在' });
      }

      const letter = new Letter({
        senderId: req.user.id,
        receiverId: receiver._id,
        content,
        sendTime: new Date(),
        receiveTime: new Date(receiveTime),
        status: 'pending'
      });
      
      await letter.save();
      
      if (req.cache) {
        req.cache.del(`letters:${req.user.id}`);
        req.cache.del(`letters:${receiver._id}`);
      }

      res.json({ msg: '信笺创建成功', letter });
    } catch (err) {
      console.error(err.message);
      res.status(500).json({ error: '服务器错误' });
    }
  }
);

router.get('/my', auth, async (req, res) => {
  try {
    const cacheKey = `letters:${req.user.id}`;
    
    if (req.cache) {
      const cachedLetters = req.cache.get(cacheKey);
      if (cachedLetters) {
        return res.json(cachedLetters);
      }
    }

    const userLetters = await Letter.findByUserId(req.user.id);
    
    if (req.cache) {
      req.cache.set(cacheKey, userLetters);
    }

    res.json(userLetters);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('服务器错误');
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const letter = await Letter.findById(req.params.id);
    if (!letter) {
      return res.status(404).json({ error: '信笺不存在' });
    }

    if (letter.senderId.toString() !== req.user.id && letter.receiverId.toString() !== req.user.id) {
      return res.status(403).json({ error: '无权限访问此信笺' });
    }

    if (letter.receiverId.toString() === req.user.id && letter.status === 'delivered') {
      try {
        await letter.updateStatus('read');
        if (req.cache) {
          req.cache.del(`letters:${req.user.id}`);
        }
      } catch (error) {
        console.error('更新信笺状态失败:', error.message);
        // 继续执行，不影响返回信笺详情
      }
    }

    res.json(letter);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('服务器错误');
  }
});

router.post('/:id/reply', 
  auth,
  async (req, res) => {
    try {
      const { replyContent } = req.body;

      if (!replyContent || replyContent.length === 0 || replyContent.length > 5000) {
        return res.status(400).json({ error: '回复内容不能为空且长度不能超过5000个字符' });
      }

      const letter = await Letter.findById(req.params.id);
      if (!letter) {
        return res.status(404).json({ error: '信笺不存在' });
      }

      if (letter.receiverId.toString() !== req.user.id) {
        return res.status(403).json({ error: '只有接收者可以回复' });
      }

      try {
        await letter.reply(replyContent);
        
        if (req.cache) {
          req.cache.del(`letters:${req.user.id}`);
          req.cache.del(`letters:${letter.senderId}`);
        }

        res.json({ msg: '回复成功', letter });
      } catch (error) {
        if (error.message.includes('只有已送达或已读的信笺才能回复')) {
          return res.status(400).json({ msg: error.message });
        }
        console.error('回复信笺失败:', error.message);
        res.status(500).send('服务器错误');
      }
    } catch (err) {
      console.error(err.message);
      res.status(500).json({ error: '服务器错误' });
    }
  }
);

router.get('/unread/count', auth, async (req, res) => {
  try {
    const unreadLetters = await Letter.findUnreadByUserId(req.user.id);
    res.json({ count: unreadLetters.length });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('服务器错误');
  }
});

module.exports = router;
