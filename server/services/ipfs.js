const pinataSDK = require('@pinata/sdk');
const dotenv = require('dotenv');
const axios = require('axios');

dotenv.config();

// 使用Infura IPFS HTTP API
const IPFS_API_URL = 'https://ipfs.infura.io:5001/api/v0';

// 初始化Pinata客户端（可选，用于持久化存储）
const pinata = new pinataSDK(process.env.PINATA_API_KEY, process.env.PINATA_API_SECRET);

/**
 * 上传文件到IPFS
 * @param {Buffer} fileBuffer - 文件缓冲区
 * @param {string} fileName - 文件名
 * @returns {Promise<string>} - IPFS哈希
 */
async function uploadFileToIPFS(fileBuffer, fileName) {
  try {
    // 使用Pinata SDK上传文件
    if (process.env.PINATA_API_KEY && process.env.PINATA_API_SECRET) {
      const options = {
        pinataMetadata: {
          name: fileName
        }
      };
      const result = await pinata.pinFileToIPFS(fileBuffer, options);
      return result.IpfsHash;
    } else {
      // 如果没有Pinata API密钥，使用Infura IPFS API
      const response = await axios.post(`${IPFS_API_URL}/add`, fileBuffer, {
        headers: {
          'Content-Type': 'application/octet-stream'
        },
        params: {
          pin: true,
          name: fileName
        }
      });
      return response.data.Hash;
    }
  } catch (error) {
    console.error('上传文件到IPFS失败:', error);
    throw error;
  }
}

/**
 * 上传JSON数据到IPFS
 * @param {Object} data - JSON数据
 * @returns {Promise<string>} - IPFS哈希
 */
async function uploadJSONToIPFS(data) {
  try {
    // 使用Pinata SDK上传JSON
    if (process.env.PINATA_API_KEY && process.env.PINATA_API_SECRET) {
      const options = {
        pinataMetadata: {
          name: 'metadata.json'
        }
      };
      const result = await pinata.pinJSONToIPFS(data, options);
      return result.IpfsHash;
    } else {
      // 如果没有Pinata API密钥，使用Infura IPFS API
      const jsonString = JSON.stringify(data);
      const response = await axios.post(`${IPFS_API_URL}/add`, jsonString, {
        headers: {
          'Content-Type': 'application/json'
        },
        params: {
          pin: true,
          name: 'metadata.json'
        }
      });
      return response.data.Hash;
    }
  } catch (error) {
    console.error('上传JSON到IPFS失败:', error);
    throw error;
  }
}

module.exports = {
  uploadFileToIPFS,
  uploadJSONToIPFS
};