const mongoose = require('mongoose');

const NFTschema = new mongoose.Schema({
  tokenId: {
    type: String,
    required: true,
    unique: true
  },
  tokenURI: {
    type: String,
    required: true
  },
  contractAddress: {
    type: String,
    required: true,
    index: true,
    validate: {
      validator: function(v) {
        return /^0x[a-fA-F0-9]{40}$/.test(v);
      },
      message: '无效的以太坊地址格式'
    }
  },
  owner: {
    type: String,
    required: true,
    index: true,
    validate: {
      validator: function(v) {
        return /^0x[a-fA-F0-9]{40}$/.test(v);
      },
      message: '无效的以太坊地址格式'
    }
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  transactionHash: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return /^0x[a-fA-F0-9]{64}$/.test(v);
      },
      message: '无效的交易哈希格式'
    }
  },
  status: {
    type: String,
    enum: ['pending', 'success', 'failed'],
    default: 'pending'
  },
  blockNumber: {
    type: Number
  },
  confirmations: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// 索引设置，提高查询性能
// 已在schema中通过index: true定义了owner和contractAddress的索引

// 中间件，自动更新updatedAt字段
NFTschema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

const NFT = mongoose.model('NFT', NFTschema);

module.exports = NFT;