const dotenv = require('dotenv');
const NFT = require('../models/NFT');

dotenv.config();

async function uploadJSONToIPFS(data) {
  return `Qm${Math.random().toString(36).substring(2, 46)}`;
}

async function mintNFT(to, metadata) {
  try {
    const metadataHash = await uploadJSONToIPFS(metadata);
    const tokenURI = `https://ipfs.io/ipfs/${metadataHash}`;
    
    const transactionHash = `0x${Math.random().toString(16).substring(2, 66)}`;
    
    // 生成唯一的tokenId：时间戳 + 随机数
    const tokenId = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    
    const nftData = new NFT({
      tokenId,
      tokenURI,
      contractAddress: process.env.CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000',
      owner: to,
      metadata,
      transactionHash,
      status: 'success'
    });
    
    await nftData.save();
    
    return {
      success: true,
      tokenId,
      tokenURI,
      transactionHash
    };
  } catch (error) {
    console.error('铸造NFT失败:', error);
    throw error;
  }
}

async function mintBatchNFT(to, metadataArray) {
  try {
    const tokenURIs = [];
    for (let i = 0; i < metadataArray.length; i++) {
      const metadataHash = await uploadJSONToIPFS(metadataArray[i]);
      tokenURIs.push(`https://ipfs.io/ipfs/${metadataHash}`);
    }
    
    const transactionHash = `0x${Math.random().toString(16).substring(2, 66)}`;
    
    const tokenIds = [];
    const nftDocuments = [];
    
    for (let i = 0; i < metadataArray.length; i++) {
      const tokenId = `${Date.now()}-${i}`;
      tokenIds.push(tokenId);
      
      nftDocuments.push({
        tokenId,
        tokenURI: tokenURIs[i],
        contractAddress: process.env.CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000',
        owner: to,
        metadata: metadataArray[i],
        transactionHash,
        status: 'success'
      });
    }
    
    await NFT.insertMany(nftDocuments);
    
    return {
      success: true,
      tokenIds,
      tokenURIs,
      transactionHash
    };
  } catch (error) {
    console.error('批量铸造NFT失败:', error);
    throw error;
  }
}

async function trackTransaction(transactionHash) {
  try {
    // 查找对应的NFT
    const nft = await NFT.findOne({ transactionHash });
    
    if (nft) {
      // 模拟交易状态更新
      const blockNumber = Math.floor(Math.random() * 1000000);
      const confirmations = Math.floor(Math.random() * 10);
      
      // 更新NFT状态
      nft.status = 'success';
      nft.blockNumber = blockNumber;
      nft.confirmations = confirmations;
      await nft.save();
      
      return {
        status: 'success',
        transactionHash,
        blockNumber,
        confirmations,
        tokenId: nft.tokenId
      };
    } else {
      throw new Error('未找到对应的NFT交易');
    }
  } catch (error) {
    console.error('跟踪交易状态失败:', error);
    throw error;
  }
}

module.exports = {
  mintNFT,
  mintBatchNFT,
  trackTransaction
};
