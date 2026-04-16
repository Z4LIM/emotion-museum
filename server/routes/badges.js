const express = require('express');
const router = express.Router();
const Badge = require('../models/Badge');
const auth = require('../../middleware/auth');

router.get('/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // 权限验证：用户只能获取自己的徽章
    if (userId !== req.user.id) {
      return res.status(403).json({ error: '无权限访问其他用户的徽章' });
    }
    
    const cacheKey = `badges:${userId}`;
    if (req.cache) {
      const cachedBadges = req.cache.get(cacheKey);
      if (cachedBadges) {
        return res.json(cachedBadges);
      }
    }

    const userBadges = await Badge.find({ userId });
    
    if (req.cache) {
      req.cache.set(cacheKey, userBadges);
    }

    res.json(userBadges);
  } catch (error) {
    console.error('获取用户徽章失败:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

router.get('/:userId/:badgeId', auth, async (req, res) => {
  try {
    const { userId, badgeId } = req.params;
    
    // 权限验证：用户只能获取自己的徽章
    if (userId !== req.user.id) {
      return res.status(403).json({ error: '无权限访问其他用户的徽章' });
    }
    
    const badge = await Badge.findOne({ userId, badgeId });
    
    if (!badge) {
      return res.status(404).json({ error: '徽章不存在' });
    }
    
    res.json(badge);
  } catch (error) {
    console.error('获取徽章详情失败:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

router.post('/sync', auth, async (req, res) => {
  try {
    const { userId, badges: newBadges } = req.body;
    
    if (!userId || !Array.isArray(newBadges)) {
      return res.status(400).json({ error: '请求参数无效' });
    }
    
    // 权限验证：用户只能同步自己的徽章
    if (userId !== req.user.id) {
      return res.status(403).json({ error: '无权限同步其他用户的徽章' });
    }
    
    const syncedBadges = [];
    
    for (const badgeData of newBadges) {
      try {
        const { badgeId, currentLevel, progress, isUnlocked, unlockedAt, version } = badgeData;
        
        // 要求客户端提供版本号
        if (version === undefined) {
          console.error(`同步徽章 ${badgeId} 失败: 缺少版本号`);
          continue;
        }
        
        const existingBadge = await Badge.findOne({ userId, badgeId });
        
        if (existingBadge) {
          if (version > existingBadge.version) {
            // 使用原子操作更新，确保并发安全
            const updatedBadge = await Badge.findOneAndUpdate(
              { userId, badgeId, version: existingBadge.version },
              {
                $set: {
                  currentLevel,
                  progress,
                  isUnlocked,
                  unlockedAt
                },
                $inc: { version: 1 } // 原子递增版本号
              },
              { new: true }
            );
            
            if (updatedBadge) {
              syncedBadges.push(updatedBadge);
            } else {
              // 版本冲突，返回现有徽章
              syncedBadges.push(existingBadge);
            }
          } else {
            // 版本过期，返回现有徽章
            syncedBadges.push(existingBadge);
          }
        } else {
          const newBadge = new Badge({
            userId,
            badgeId,
            currentLevel,
            progress,
            isUnlocked,
            unlockedAt,
            version: 1
          });
          
          await newBadge.save();
          syncedBadges.push(newBadge);
        }
      } catch (error) {
        console.error(`同步徽章 ${badgeData.badgeId} 失败:`, error);
      }
    }
    
    if (req.cache) {
      req.cache.del(`badges:${userId}`);
    }
    
    res.json({ success: true, badges: syncedBadges });
  } catch (error) {
    console.error('同步徽章失败:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

router.put('/:userId/:badgeId', auth, async (req, res) => {
  try {
    const { userId, badgeId } = req.params;
    const { currentLevel, progress, isUnlocked, unlockedAt, version } = req.body;
    
    // 权限验证：用户只能更新自己的徽章
    if (userId !== req.user.id) {
      return res.status(403).json({ error: '无权限更新其他用户的徽章' });
    }
    
    // 要求客户端提供版本号
    if (version === undefined) {
      return res.status(400).json({ error: '缺少版本号' });
    }
    
    const existingBadge = await Badge.findOne({ userId, badgeId });
    
    if (existingBadge) {
      if (version > existingBadge.version) {
        // 使用原子操作更新，确保并发安全
        const updatedBadge = await Badge.findOneAndUpdate(
          { userId, badgeId, version: existingBadge.version },
          {
            $set: {
              currentLevel,
              progress,
              isUnlocked,
              unlockedAt
            },
            $inc: { version: 1 } // 原子递增版本号
          },
          { new: true }
        );
        
        if (updatedBadge) {
          if (req.cache) {
            req.cache.del(`badges:${userId}`);
          }
          res.json(updatedBadge);
        } else {
          // 版本冲突，返回冲突状态
          return res.status(409).json({ error: '版本冲突，请重新获取最新数据' });
        }
      } else {
        // 版本过期，返回冲突状态
        return res.status(409).json({ error: '版本过期，请重新获取最新数据' });
      }
    } else {
      const newBadge = new Badge({
        userId,
        badgeId,
        currentLevel,
        progress,
        isUnlocked,
        unlockedAt,
        version: 1
      });
      
      await newBadge.save();
      
      if (req.cache) {
        req.cache.del(`badges:${userId}`);
      }
      
      res.json(newBadge);
    }
  } catch (error) {
    console.error('更新徽章失败:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

router.delete('/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // 权限验证：用户只能删除自己的徽章
    if (userId !== req.user.id) {
      return res.status(403).json({ error: '无权限删除其他用户的徽章' });
    }
    
    await Badge.deleteMany({ userId });
    
    if (req.cache) {
      req.cache.del(`badges:${userId}`);
    }
    
    res.json({ success: true, message: '徽章已删除' });
  } catch (error) {
    console.error('删除徽章失败:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

module.exports = router;
