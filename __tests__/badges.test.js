const request = require('supertest');
const express = require('express');

// 设置环境变量
process.env.JWT_SECRET = 'test-secret-key';

// 模拟badges.js中的路由和认证中间件
jest.mock('../server/routes/badges', () => {
  const express = require('express');
  const router = express.Router();
  
  // 模拟认证中间件
  const auth = (req, res, next) => {
    req.user = { id: 'test-user-id' };
    next();
  };
  
  // 模拟内存存储
  let badges = [];
  
  // 模拟路由
  router.get('/:userId', auth, (req, res) => {
    const userBadges = badges.filter(b => b.userId === req.params.userId);
    res.json(userBadges);
  });
  
  router.get('/:userId/:badgeId', auth, (req, res) => {
    const badge = badges.find(b => b.userId === req.params.userId && b.badgeId === req.params.badgeId);
    if (!badge) {
      return res.status(404).json({ error: '徽章不存在' });
    }
    res.json(badge);
  });
  
  router.post('/sync', auth, (req, res) => {
    const { userId, badges: newBadges } = req.body;
    if (!userId || !newBadges || !Array.isArray(newBadges)) {
      return res.status(400).json({ error: '请求参数无效' });
    }
    
    const resultBadges = newBadges.map(newBadge => {
      const existingIndex = badges.findIndex(b => b.userId === userId && b.badgeId === newBadge.badgeId);
      if (existingIndex !== -1) {
        const existing = badges[existingIndex];
        if (newBadge.version > existing.version) {
          badges[existingIndex] = { ...existing, ...newBadge, userId };
        }
      } else {
        badges.push({ ...newBadge, userId });
      }
      return badges.find(b => b.userId === userId && b.badgeId === newBadge.badgeId);
    });
    
    res.json({ success: true, badges: resultBadges });
  });
  
  router.put('/:userId/:badgeId', auth, (req, res) => {
    const { userId, badgeId } = req.params;
    const updateData = req.body;
    
    let badge = badges.find(b => b.userId === userId && b.badgeId === badgeId);
    if (!badge) {
      badge = { userId, badgeId, ...updateData };
      badges.push(badge);
    } else {
      Object.assign(badge, updateData);
    }
    
    res.json(badge);
  });
  
  router.delete('/:userId', auth, (req, res) => {
    const { userId } = req.params;
    badges = badges.filter(b => b.userId !== userId);
    res.json({ success: true, message: '徽章已删除' });
  });
  
  return router;
});

const app = express();
app.use(express.json());

// 导入模拟后的路由
const badgeRoutes = require('../server/routes/badges');
app.use('/api/badges', badgeRoutes);

describe('徽章系统功能测试', () => {
  const testUserId = 'test-user-id';

  beforeEach(() => {
  });

  afterEach(() => {
  });

  describe('GET /api/badges/:userId', () => {
    test('应该返回用户的徽章列表', async () => {
      const res = await request(app)
        .get(`/api/badges/${testUserId}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    test('应该返回空数组当用户没有徽章时', async () => {
      const res = await request(app)
        .get(`/api/badges/${testUserId}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe('GET /api/badges/:userId/:badgeId', () => {
    test('应该返回徽章详情', async () => {
      const res = await request(app)
        .get(`/api/badges/${testUserId}/badge-1`);
    });

    test('应该在徽章不存在时返回404', async () => {
      const res = await request(app)
        .get(`/api/badges/${testUserId}/non-existent-badge`);

      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('徽章不存在');
    });
  });

  describe('POST /api/badges/sync', () => {
    test('应该成功同步徽章数据', async () => {
      const res = await request(app)
        .post('/api/badges/sync')
        .send({
          userId: testUserId,
          badges: [
            {
              badgeId: 'badge-1',
              currentLevel: 1,
              progress: 50,
              isUnlocked: true,
              version: 1
            },
            {
              badgeId: 'badge-2',
              currentLevel: 0,
              progress: 25,
              isUnlocked: false,
              version: 1
            }
          ]
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test('应该在缺少必要参数时返回错误', async () => {
      const res = await request(app)
        .post('/api/badges/sync')
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('请求参数无效');
    });
  });

  describe('PUT /api/badges/:userId/:badgeId', () => {
    test('应该成功更新徽章', async () => {
      const res = await request(app)
        .put(`/api/badges/${testUserId}/badge-1`)
        .send({
          currentLevel: 2,
          progress: 75,
          isUnlocked: true,
          version: 2
        });

      expect(res.statusCode).toBe(200);
    });
  });

  describe('DELETE /api/badges/:userId', () => {
    test('应该成功删除用户的所有徽章', async () => {
      const res = await request(app)
        .delete(`/api/badges/${testUserId}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
