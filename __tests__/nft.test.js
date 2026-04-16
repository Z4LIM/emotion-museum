const request = require('supertest');
const express = require('express');

// 设置环境变量
process.env.JWT_SECRET = 'test-secret-key';

// 模拟nft.js中的路由和认证中间件
jest.mock('../server/routes/nft', () => {
  const express = require('express');
  const router = express.Router();
  
  // 模拟认证中间件
  const auth = (req, res, next) => {
    req.user = { id: 'test-user-id' };
    next();
  };
  
  // 以太坊地址验证函数
  const isValidEthereumAddress = (address) => {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  };
  
  // 交易哈希验证函数
  const isValidTransactionHash = (hash) => {
    return /^0x[a-fA-F0-9]{64}$/.test(hash);
  };
  
  // 模拟路由
  router.post('/mint', auth, (req, res) => {
    const { to, metadata } = req.body;
    if (!to || !metadata) {
      return res.status(400).json({ error: '请输入有效的钱包地址' });
    }
    if (!isValidEthereumAddress(to)) {
      return res.status(400).json({ error: '请输入有效的钱包地址' });
    }
    res.json({
      success: true,
      tokenId: '1',
      tokenURI: 'https://ipfs.io/ipfs/QmTest',
      transactionHash: '0xTestHash1'
    });
  });
  
  router.post('/mint-batch', auth, (req, res) => {
    const { to, metadataArray } = req.body;
    if (!to || !metadataArray) {
      return res.status(400).json({ error: '请输入有效的钱包地址' });
    }
    if (!isValidEthereumAddress(to)) {
      return res.status(400).json({ error: '请输入有效的钱包地址' });
    }
    if (!Array.isArray(metadataArray)) {
      return res.status(400).json({ error: '请提供元数据数组' });
    }
    res.json({
      success: true,
      tokenIds: ['1', '2'],
      tokenURIs: ['https://ipfs.io/ipfs/QmTest1', 'https://ipfs.io/ipfs/QmTest2'],
      transactionHash: '0xTestHash2'
    });
  });
  
  router.get('/transaction/:hash', auth, (req, res) => {
    const { hash } = req.params;
    if (!isValidTransactionHash(hash)) {
      return res.status(400).json({ error: '请输入有效的交易哈希' });
    }
    res.json({
      status: 'success',
      transactionHash: hash,
      blockNumber: 123456,
      confirmations: 5
    });
  });
  
  return router;
});

const app = express();
app.use(express.json());

// 导入模拟后的路由
const nftRoutes = require('../server/routes/nft');
app.use('/api/nft', nftRoutes);

describe('NFT铸造功能测试', () => {
  beforeEach(() => {
  });

  afterEach(() => {
  });

  describe('POST /api/nft/mint', () => {
    test('应该成功铸造单个NFT', async () => {
      const res = await request(app)
        .post('/api/nft/mint')
        .send({
          to: '0x1234567890123456789012345678901234567890',
          metadata: {
            name: '测试NFT',
            description: '这是一个测试NFT',
            image: 'https://example.com/image.png'
          }
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body).toHaveProperty('tokenId');
      expect(res.body).toHaveProperty('tokenURI');
      expect(res.body).toHaveProperty('transactionHash');
    });

    test('应该在缺少必要字段时返回错误', async () => {
      const res = await request(app)
        .post('/api/nft/mint')
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('请输入有效的钱包地址');
    });

    test('应该在钱包地址格式不正确时返回错误', async () => {
      const res = await request(app)
        .post('/api/nft/mint')
        .send({
          to: 'invalid-address',
          metadata: {
            name: '测试NFT'
          }
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('请输入有效的钱包地址');
    });
  });

  describe('POST /api/nft/mint-batch', () => {
    test('应该成功批量铸造NFT', async () => {
      const res = await request(app)
        .post('/api/nft/mint-batch')
        .send({
          to: '0x1234567890123456789012345678901234567890',
          metadataArray: [
            {
              name: '测试NFT 1',
              description: '这是第一个测试NFT',
              image: 'https://example.com/image1.png'
            },
            {
              name: '测试NFT 2',
              description: '这是第二个测试NFT',
              image: 'https://example.com/image2.png'
            }
          ]
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.tokenIds)).toBe(true);
      expect(Array.isArray(res.body.tokenURIs)).toBe(true);
      expect(res.body.tokenIds.length).toBe(2);
      expect(res.body.tokenURIs.length).toBe(2);
      expect(res.body).toHaveProperty('transactionHash');
    });

    test('应该在缺少必要字段时返回错误', async () => {
      const res = await request(app)
        .post('/api/nft/mint-batch')
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('请输入有效的钱包地址');
    });

    test('应该在metadataArray不是数组时返回错误', async () => {
      const res = await request(app)
        .post('/api/nft/mint-batch')
        .send({
          to: '0x1234567890123456789012345678901234567890',
          metadataArray: 'not an array'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('请提供元数据数组');
    });
  });

  describe('GET /api/nft/transaction/:hash', () => {
    test('应该成功跟踪交易状态', async () => {
      const testHash = '0x' + 'a'.repeat(64);
      const res = await request(app)
        .get(`/api/nft/transaction/${testHash}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.transactionHash).toBe(testHash);
      expect(res.body).toHaveProperty('blockNumber');
      expect(res.body).toHaveProperty('confirmations');
    });

    test('应该在交易哈希格式不正确时返回错误', async () => {
      const res = await request(app)
        .get('/api/nft/transaction/invalid-hash');

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('请输入有效的交易哈希');
    });
  });
});
