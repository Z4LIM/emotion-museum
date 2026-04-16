const express = require('express');
const router = express.Router();
const { body, param, validationResult } = require('express-validator');
const { mintNFT, mintBatchNFT, trackTransaction } = require('../services/nft');
const auth = require('../../middleware/auth');

/**
 * @route POST /api/nft/mint
 * @desc 铸造单个NFT
 * @access Private
 */
router.post('/mint', 
  auth,
  [
    body('to', '请输入有效的钱包地址').notEmpty().isLength({ min: 42, max: 42 }).trim(),
    body('metadata', '请提供元数据').notEmpty().isObject()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg });
      }
      
      const { to, metadata } = req.body;
      
      // 使用实际的NFT服务铸造NFT
      const result = await mintNFT(to, metadata);
      
      res.status(200).json(result);
    } catch (error) {
      console.error('铸造NFT失败:', error);
      res.status(500).json({ error: '铸造NFT失败' });
    }
  }
);

/**
 * @route POST /api/nft/mint-batch
 * @desc 批量铸造NFT
 * @access Private
 */
router.post('/mint-batch', 
  auth,
  [
    body('to', '请输入有效的钱包地址').notEmpty().isLength({ min: 42, max: 42 }).trim(),
    body('metadataArray', '请提供元数据数组').notEmpty().isArray(),
    body('metadataArray.*', '元数据必须是对象').isObject()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg });
      }
      
      const { to, metadataArray } = req.body;
      
      // 使用实际的NFT服务批量铸造NFT
      const result = await mintBatchNFT(to, metadataArray);
      
      res.status(200).json(result);
    } catch (error) {
      console.error('批量铸造NFT失败:', error);
      res.status(500).json({ error: '批量铸造NFT失败' });
    }
  }
);

/**
 * @route GET /api/nft/transaction/:hash
 * @desc 跟踪交易状态
 * @access Private
 */
router.get('/transaction/:hash', 
  auth,
  [
    param('hash', '请输入有效的交易哈希').notEmpty().isLength({ min: 66, max: 66 })
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg });
      }
      
      const { hash } = req.params;
      
      // 使用实际的NFT服务跟踪交易状态
      const result = await trackTransaction(hash);
      
      res.status(200).json(result);
    } catch (error) {
      console.error('跟踪交易状态失败:', error);
      res.status(500).json({ error: '跟踪交易状态失败' });
    }
  }
);

module.exports = router;