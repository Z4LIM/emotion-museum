# NFT 详细实现方案

## 1. 方案概述

本方案详细说明了情绪博物馆项目中 NFT 功能的实现细节，包括钱包连接、NFT 铸造、批量铸造、链上管理等核心功能。方案采用模块化设计，确保代码可维护性和扩展性。

## 2. 技术栈

- **前端**: React + TypeScript + Vite
- **Web3 库**: ethers.js + wagmi + WalletConnect
- **区块链**: 支持 Ethereum、Polygon、Arbitrum、Optimism、Base
- **存储**: IPFS/Arweave (用于 NFT 元数据和图片)
- **合约**: ERC-721/ERC-1155 标准

## 3. 架构设计

### 3.1 目录结构

```
src/
├── services/
│   ├── web3Service.ts       # Web3 核心服务
│   ├── nftService.ts        # NFT 管理服务
│   └── ipfsService.ts       # IPFS 存储服务
├── components/
│   ├── web3/
│   │   ├── WalletConnect.tsx    # 钱包连接组件
│   │   ├── NftMint.tsx           # NFT 铸造组件
│   │   ├── NftBatchMint.tsx      # 批量铸造组件
│   │   ├── NftGallery.tsx        # NFT 画廊组件
│   │   └── NftDetail.tsx         # NFT 详情组件
│   └── common/
│       ├── TransactionStatus.tsx # 交易状态组件
│       └── ChainSelector.tsx     # 链选择组件
├── hooks/
│   ├── useWallet.ts         # 钱包连接钩子
│   └── useNft.ts            # NFT 操作钩子
├── config/
│   └── blockchain.ts        # 区块链配置
└── utils/
    └── web3Utils.ts         # Web3 工具函数
```

### 3.2 核心模块

1. **Web3 服务** - 处理钱包连接、链切换、交易签名
2. **NFT 服务** - 处理 NFT 铸造、批量铸造、查询
3. **IPFS 服务** - 处理 NFT 元数据和图片存储
4. **UI 组件** - 提供用户交互界面

## 4. 详细实现

### 4.1 区块链配置

**文件**: `src/config/blockchain.ts`

```typescript
// 支持的链配置
export const SUPPORTED_CHAINS = {
  ethereum: {
    chainId: 1,
    name: 'Ethereum Mainnet',
    rpcUrls: ['https://mainnet.infura.io/v3/YOUR_INFURA_KEY'],
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrls: ['https://etherscan.io']
  },
  polygon: {
    chainId: 137,
    name: 'Polygon Mainnet',
    rpcUrls: ['https://polygon-rpc.com'],
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    blockExplorerUrls: ['https://polygonscan.com']
  },
  arbitrum: {
    chainId: 42161,
    name: 'Arbitrum One',
    rpcUrls: ['https://arb1.arbitrum.io/rpc'],
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrls: ['https://arbiscan.io']
  },
  optimism: {
    chainId: 10,
    name: 'Optimism',
    rpcUrls: ['https://mainnet.optimism.io'],
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrls: ['https://optimistic.etherscan.io']
  },
  base: {
    chainId: 8453,
    name: 'Base',
    rpcUrls: ['https://mainnet.base.org'],
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrls: ['https://basescan.org']
  },
  // 测试网络
  sepolia: {
    chainId: 11155111,
    name: 'Sepolia Testnet',
    rpcUrls: ['https://sepolia.infura.io/v3/YOUR_INFURA_KEY'],
    nativeCurrency: { name: 'Sepolia Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrls: ['https://sepolia.etherscan.io']
  },
  mumbai: {
    chainId: 80001,
    name: 'Polygon Mumbai',
    rpcUrls: ['https://mumbai.polygonscan.com'],
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    blockExplorerUrls: ['https://mumbai.polygonscan.com']
  }
};

// 合约地址配置
export const CONTRACT_ADDRESSES = {
  ethereum: {
    nft: '0xYourEthereumNFTContractAddress'
  },
  polygon: {
    nft: '0xYourPolygonNFTContractAddress'
  },
  arbitrum: {
    nft: '0xYourArbitrumNFTContractAddress'
  },
  optimism: {
    nft: '0xYourOptimismNFTContractAddress'
  },
  base: {
    nft: '0xYourBaseNFTContractAddress'
  },
  sepolia: {
    nft: '0xYourSepoliaNFTContractAddress'
  },
  mumbai: {
    nft: '0xYourMumbaiNFTContractAddress'
  }
};
```

### 4.2 Web3 服务

**文件**: `src/services/web3Service.ts`

```typescript
import { ethers } from 'ethers';
import { SUPPORTED_CHAINS, CONTRACT_ADDRESSES } from '../config/blockchain';

// NFT 合约 ABI
const NFT_CONTRACT_ABI = [
  {
    "constant": false,
    "inputs": [
      { "name": "to", "type": "address" },
      { "name": "tokenURI", "type": "string" }
    ],
    "name": "mint",
    "outputs": [
      { "name": "", "type": "uint256" }
    ],
    "payable": false,
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "constant": false,
    "inputs": [
      { "name": "to", "type": "address" },
      { "name": "tokenURIs", "type": "string[]" }
    ],
    "name": "batchMint",
    "outputs": [
      { "name": "", "type": "uint256[]" }
    ],
    "payable": false,
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [
      { "name": "tokenId", "type": "uint256" }
    ],
    "name": "tokenURI",
    "outputs": [
      { "name": "", "type": "string" }
    ],
    "payable": false,
    "stateMutability": "view",
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [
      { "name": "owner", "type": "address" }
    ],
    "name": "balanceOf",
    "outputs": [
      { "name": "", "type": "uint256" }
    ],
    "payable": false,
    "stateMutability": "view",
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [
      { "name": "owner", "type": "address" },
      { "name": "index", "type": "uint256" }
    ],
    "name": "tokenOfOwnerByIndex",
    "outputs": [
      { "name": "", "type": "uint256" }
    ],
    "payable": false,
    "stateMutability": "view",
    "type": "function"
  }
];

class Web3Service {
  private provider: ethers.providers.Web3Provider | null = null;
  private signer: ethers.Signer | null = null;
  private currentChainId: number | null = null;

  // 连接钱包
  async connectWallet(): Promise<{ address: string; chainId: number }> {
    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask is not installed');
    }

    this.provider = new ethers.providers.Web3Provider(window.ethereum);
    this.signer = this.provider.getSigner();

    // 请求账户访问
    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts'
    });

    // 获取当前链
    const network = await this.provider.getNetwork();
    this.currentChainId = network.chainId;

    return {
      address: accounts[0],
      chainId: network.chainId
    };
  }

  // 切换链
  async switchChain(chainId: number): Promise<boolean> {
    if (!this.provider) {
      throw new Error('Wallet not connected');
    }

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: ethers.utils.hexlify(chainId) }]
      });
      this.currentChainId = chainId;
      return true;
    } catch (error: any) {
      // 如果链未添加，尝试添加
      if (error.code === 4902) {
        const chain = Object.values(SUPPORTED_CHAINS).find(c => c.chainId === chainId);
        if (chain) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [chain]
          });
          this.currentChainId = chainId;
          return true;
        }
      }
      throw error;
    }
  }

  // 获取 NFT 合约实例
  getNftContract(chainId: number): ethers.Contract {
    if (!this.provider || !this.signer) {
      throw new Error('Wallet not connected');
    }

    const contractAddress = CONTRACT_ADDRESSES[chainId as keyof typeof CONTRACT_ADDRESSES]?.nft;
    if (!contractAddress) {
      throw new Error('No NFT contract address for this chain');
    }

    return new ethers.Contract(contractAddress, NFT_CONTRACT_ABI, this.signer);
  }

  // 获取当前账户
  async getCurrentAccount(): Promise<string> {
    if (!this.provider) {
      throw new Error('Wallet not connected');
    }

    const accounts = await this.provider.listAccounts();
    if (accounts.length === 0) {
      throw new Error('No accounts found');
    }

    return accounts[0];
  }

  // 获取当前链
  getCurrentChainId(): number | null {
    return this.currentChainId;
  }

  // 断开连接
  disconnect(): void {
    this.provider = null;
    this.signer = null;
    this.currentChainId = null;
  }
}

export const web3Service = new Web3Service();
```

### 4.3 IPFS 服务

**文件**: `src/services/ipfsService.ts`

```typescript
import axios from 'axios';

class IpfsService {
  private pinataApiKey: string;
  private pinataSecretApiKey: string;

  constructor() {
    this.pinataApiKey = process.env.REACT_APP_PINATA_API_KEY || '';
    this.pinataSecretApiKey = process.env.REACT_APP_PINATA_SECRET_API_KEY || '';
  }

  // 上传文件到 IPFS
  async uploadFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axios.post('https://api.pinata.cloud/pinning/pinFileToIPFS', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'pinata_api_key': this.pinataApiKey,
        'pinata_secret_api_key': this.pinataSecretApiKey
      }
    });

    return `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`;
  }

  // 上传 JSON 元数据到 IPFS
  async uploadMetadata(metadata: any): Promise<string> {
    const response = await axios.post('https://api.pinata.cloud/pinning/pinJSONToIPFS', metadata, {
      headers: {
        'Content-Type': 'application/json',
        'pinata_api_key': this.pinataApiKey,
        'pinata_secret_api_key': this.pinataSecretApiKey
      }
    });

    return `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`;
  }

  // 生成 NFT 元数据
  generateNftMetadata(emotion: string, imageUrl: string, attributes: any[]): any {
    return {
      name: `情绪博物馆 - ${emotion}`,
      description: `这是一个记录 ${emotion} 情绪的 NFT`,
      image: imageUrl,
      attributes: attributes,
      external_url: 'https://emotion-museum.com'
    };
  }
}

export const ipfsService = new IpfsService();
```

### 4.4 NFT 服务

**文件**: `src/services/nftService.ts`

```typescript
import { ethers } from 'ethers';
import { web3Service } from './web3Service';
import { ipfsService } from './ipfsService';

class NftService {
  // 铸造单个 NFT
  async mintNft(emotion: string, imageFile: File, attributes: any[]): Promise<{ tokenId: number; transactionHash: string }> {
    try {
      // 上传图片到 IPFS
      const imageUrl = await ipfsService.uploadFile(imageFile);

      // 生成并上传元数据
      const metadata = ipfsService.generateNftMetadata(emotion, imageUrl, attributes);
      const metadataUrl = await ipfsService.uploadMetadata(metadata);

      // 获取当前账户
      const account = await web3Service.getCurrentAccount();

      // 获取当前链
      const chainId = web3Service.getCurrentChainId();
      if (!chainId) {
        throw new Error('No chain selected');
      }

      // 获取合约实例
      const contract = web3Service.getNftContract(chainId);

      // 铸造 NFT
      const tx = await contract.mint(account, metadataUrl);
      const receipt = await tx.wait();

      // 提取 tokenId
      const tokenId = receipt.events?.[0]?.args?.[2];
      if (!tokenId) {
        throw new Error('Failed to get tokenId');
      }

      return {
        tokenId: tokenId.toNumber(),
        transactionHash: tx.hash
      };
    } catch (error) {
      console.error('Mint NFT error:', error);
      throw error;
    }
  }

  // 批量铸造 NFT
  async batchMintNfts(nftData: Array<{ emotion: string; imageFile: File; attributes: any[] }>): Promise<{ tokenIds: number[]; transactionHash: string }> {
    try {
      // 上传所有图片和生成元数据
      const metadataUrls = [];
      for (const data of nftData) {
        const imageUrl = await ipfsService.uploadFile(data.imageFile);
        const metadata = ipfsService.generateNftMetadata(data.emotion, imageUrl, data.attributes);
        const metadataUrl = await ipfsService.uploadMetadata(metadata);
        metadataUrls.push(metadataUrl);
      }

      // 获取当前账户
      const account = await web3Service.getCurrentAccount();

      // 获取当前链
      const chainId = web3Service.getCurrentChainId();
      if (!chainId) {
        throw new Error('No chain selected');
      }

      // 获取合约实例
      const contract = web3Service.getNftContract(chainId);

      // 批量铸造 NFT
      const tx = await contract.batchMint(account, metadataUrls);
      const receipt = await tx.wait();

      // 提取 tokenIds
      const tokenIds = receipt.events?.[0]?.args?.[1]?.map((id: ethers.BigNumber) => id.toNumber()) || [];

      return {
        tokenIds,
        transactionHash: tx.hash
      };
    } catch (error) {
      console.error('Batch mint NFT error:', error);
      throw error;
    }
  }

  // 获取用户的 NFTs
  async getUserNfts(): Promise<Array<{ tokenId: number; tokenURI: string }>> {
    try {
      // 获取当前账户
      const account = await web3Service.getCurrentAccount();

      // 获取当前链
      const chainId = web3Service.getCurrentChainId();
      if (!chainId) {
        throw new Error('No chain selected');
      }

      // 获取合约实例
      const contract = web3Service.getNftContract(chainId);

      // 获取余额
      const balance = await contract.balanceOf(account);
      const balanceNum = balance.toNumber();

      // 获取所有 tokenId
      const nfts = [];
      for (let i = 0; i < balanceNum; i++) {
        const tokenId = await contract.tokenOfOwnerByIndex(account, i);
        const tokenURI = await contract.tokenURI(tokenId);
        nfts.push({
          tokenId: tokenId.toNumber(),
          tokenURI
        });
      }

      return nfts;
    } catch (error) {
      console.error('Get user NFTs error:', error);
      throw error;
    }
  }

  // 获取 NFT 详情
  async getNftDetails(tokenId: number): Promise<any> {
    try {
      // 获取当前链
      const chainId = web3Service.getCurrentChainId();
      if (!chainId) {
        throw new Error('No chain selected');
      }

      // 获取合约实例
      const contract = web3Service.getNftContract(chainId);

      // 获取 tokenURI
      const tokenURI = await contract.tokenURI(tokenId);

      // 解析元数据
      const response = await fetch(tokenURI);
      const metadata = await response.json();

      return metadata;
    } catch (error) {
      console.error('Get NFT details error:', error);
      throw error;
    }
  }
}

export const nftService = new NftService();
```

### 4.5 钱包连接组件

**文件**: `src/components/web3/WalletConnect.tsx`

```tsx
import React, { useState } from 'react';
import { web3Service } from '../../services/web3Service';
import { SUPPORTED_CHAINS } from '../../config/blockchain';

const WalletConnect: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState('');
  const [chainId, setChainId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const handleConnect = async () => {
    try {
      setError('');
      const result = await web3Service.connectWallet();
      setAddress(result.address);
      setChainId(result.chainId);
      setIsConnected(true);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDisconnect = () => {
    web3Service.disconnect();
    setIsConnected(false);
    setAddress('');
    setChainId(null);
  };

  const handleSwitchChain = async (targetChainId: number) => {
    try {
      setError('');
      await web3Service.switchChain(targetChainId);
      setChainId(targetChainId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="wallet-connect">
      {!isConnected ? (
        <button
          onClick={handleConnect}
          className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition duration-300"
        >
          连接钱包
        </button>
      ) : (
        <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">
              已连接: {address.substring(0, 6)}...{address.substring(address.length - 4)}
            </span>
            <button
              onClick={handleDisconnect}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-1 rounded-md text-sm font-medium"
            >
              断开
            </button>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              选择网络
            </label>
            <select
              value={chainId || ''}
              onChange={(e) => handleSwitchChain(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Object.values(SUPPORTED_CHAINS).map((chain) => (
                <option key={chain.chainId} value={chain.chainId}>
                  {chain.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
      {error && (
        <div className="mt-2 text-sm text-red-600">
          {error}
        </div>
      )}
    </div>
  );
};

export default WalletConnect;
```

### 4.6 NFT 铸造组件

**文件**: `src/components/web3/NftMint.tsx`

```tsx
import React, { useState } from 'react';
import { nftService } from '../../services/nftService';
import { web3Service } from '../../services/web3Service';

const NftMint: React.FC = () => {
  const [emotion, setEmotion] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [attributes, setAttributes] = useState<Array<{ trait_type: string; value: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [tokenId, setTokenId] = useState<number | null>(null);
  const [transactionHash, setTransactionHash] = useState('');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleAddAttribute = () => {
    setAttributes([...attributes, { trait_type: '', value: '' }]);
  };

  const handleAttributeChange = (index: number, field: 'trait_type' | 'value', value: string) => {
    const newAttributes = [...attributes];
    newAttributes[index][field] = value;
    setAttributes(newAttributes);
  };

  const handleRemoveAttribute = (index: number) => {
    const newAttributes = attributes.filter((_, i) => i !== index);
    setAttributes(newAttributes);
  };

  const handleMint = async () => {
    if (!emotion || !image) {
      setError('请填写情绪并上传图片');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      // 检查钱包连接
      try {
        await web3Service.getCurrentAccount();
      } catch {
        await web3Service.connectWallet();
      }

      // 铸造 NFT
      const result = await nftService.mintNft(emotion, image, attributes);
      setTokenId(result.tokenId);
      setTransactionHash(result.transactionHash);
      setSuccess('NFT 铸造成功！');

      // 重置表单
      setEmotion('');
      setImage(null);
      setAttributes([]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nft-mint">
      <h2 className="text-2xl font-bold mb-6">铸造情绪 NFT</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
          {tokenId && (
            <div className="mt-2">
              <p>Token ID: {tokenId}</p>
              <p>交易哈希: {transactionHash}</p>
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            情绪
          </label>
          <input
            type="text"
            value={emotion}
            onChange={(e) => setEmotion(e.target.value)}
            placeholder="输入情绪..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            图片
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {image && (
            <div className="mt-2 text-sm text-gray-600">
              已选择: {image.name}
            </div>
          )}
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700">
              属性
            </label>
            <button
              onClick={handleAddAttribute}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              添加属性
            </button>
          </div>
          
          {attributes.map((attr, index) => (
            <div key={index} className="flex space-x-2 mb-2">
              <input
                type="text"
                value={attr.trait_type}
                onChange={(e) => handleAttributeChange(index, 'trait_type', e.target.value)}
                placeholder="属性类型"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                value={attr.value}
                onChange={(e) => handleAttributeChange(index, 'value', e.target.value)}
                placeholder="属性值"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => handleRemoveAttribute(index)}
                className="text-red-600 hover:text-red-800"
              >
                删除
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={handleMint}
          disabled={loading}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition duration-300 disabled:opacity-50"
        >
          {loading ? '铸造中...' : '铸造 NFT'}
        </button>
      </div>
    </div>
  );
};

export default NftMint;
```

### 4.7 批量铸造组件

**文件**: `src/components/web3/NftBatchMint.tsx`

```tsx
import React, { useState } from 'react';
import { nftService } from '../../services/nftService';
import { web3Service } from '../../services/web3Service';

interface NftItem {
  emotion: string;
  image: File | null;
  attributes: Array<{ trait_type: string; value: string }>;
}

const NftBatchMint: React.FC = () => {
  const [nftItems, setNftItems] = useState<NftItem[]>([
    { emotion: '', image: null, attributes: [] }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [tokenIds, setTokenIds] = useState<number[]>([]);
  const [transactionHash, setTransactionHash] = useState('');

  const handleAddItem = () => {
    setNftItems([...nftItems, { emotion: '', image: null, attributes: [] }]);
  };

  const handleRemoveItem = (index: number) => {
    if (nftItems.length > 1) {
      const newItems = nftItems.filter((_, i) => i !== index);
      setNftItems(newItems);
    }
  };

  const handleEmotionChange = (index: number, value: string) => {
    const newItems = [...nftItems];
    newItems[index].emotion = value;
    setNftItems(newItems);
  };

  const handleImageChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const newItems = [...nftItems];
      newItems[index].image = e.target.files[0];
      setNftItems(newItems);
    }
  };

  const handleAddAttribute = (index: number) => {
    const newItems = [...nftItems];
    newItems[index].attributes = [...newItems[index].attributes, { trait_type: '', value: '' }];
    setNftItems(newItems);
  };

  const handleAttributeChange = (itemIndex: number, attrIndex: number, field: 'trait_type' | 'value', value: string) => {
    const newItems = [...nftItems];
    newItems[itemIndex].attributes[attrIndex][field] = value;
    setNftItems(newItems);
  };

  const handleRemoveAttribute = (itemIndex: number, attrIndex: number) => {
    const newItems = [...nftItems];
    newItems[itemIndex].attributes = newItems[itemIndex].attributes.filter((_, i) => i !== attrIndex);
    setNftItems(newItems);
  };

  const handleBatchMint = async () => {
    // 验证所有项目
    const validItems = nftItems.filter(item => item.emotion && item.image);
    if (validItems.length === 0) {
      setError('请至少填写一个有效的 NFT 项目');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      // 检查钱包连接
      try {
        await web3Service.getCurrentAccount();
      } catch {
        await web3Service.connectWallet();
      }

      // 准备批量铸造数据
      const batchData = validItems.map(item => ({
        emotion: item.emotion,
        imageFile: item.image!,
        attributes: item.attributes
      }));

      // 批量铸造
      const result = await nftService.batchMintNfts(batchData);
      setTokenIds(result.tokenIds);
      setTransactionHash(result.transactionHash);
      setSuccess(`成功铸造 ${result.tokenIds.length} 个 NFT！`);

      // 重置表单
      setNftItems([{ emotion: '', image: null, attributes: [] }]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nft-batch-mint">
      <h2 className="text-2xl font-bold mb-6">批量铸造情绪 NFT</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
          {tokenIds.length > 0 && (
            <div className="mt-2">
              <p>Token IDs: {tokenIds.join(', ')}</p>
              <p>交易哈希: {transactionHash}</p>
            </div>
          )}
        </div>
      )}

      {nftItems.map((item, index) => (
        <div key={index} className="border border-gray-200 rounded-lg p-4 mb-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-medium">NFT #{index + 1}</h3>
            {nftItems.length > 1 && (
              <button
                onClick={() => handleRemoveItem(index)}
                className="text-red-600 hover:text-red-800"
              >
                删除
              </button>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                情绪
              </label>
              <input
                type="text"
                value={item.emotion}
                onChange={(e) => handleEmotionChange(index, e.target.value)}
                placeholder="输入情绪..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                图片
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageChange(index, e)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {item.image && (
                <div className="mt-2 text-sm text-gray-600">
                  已选择: {item.image.name}
                </div>
              )}
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  属性
                </label>
                <button
                  onClick={() => handleAddAttribute(index)}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  添加属性
                </button>
              </div>
              
              {item.attributes.map((attr, attrIndex) => (
                <div key={attrIndex} className="flex space-x-2 mb-2">
                  <input
                    type="text"
                    value={attr.trait_type}
                    onChange={(e) => handleAttributeChange(index, attrIndex, 'trait_type', e.target.value)}
                    placeholder="属性类型"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    value={attr.value}
                    onChange={(e) => handleAttributeChange(index, attrIndex, 'value', e.target.value)}
                    placeholder="属性值"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => handleRemoveAttribute(index, attrIndex)}
                    className="text-red-600 hover:text-red-800"
                  >
                    删除
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      <div className="flex justify-between items-center mb-4">
        <button
          onClick={handleAddItem}
          className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-md text-sm font-medium"
        >
          添加 NFT
        </button>
      </div>

      <button
        onClick={handleBatchMint}
        disabled={loading}
        className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition duration-300 disabled:opacity-50"
      >
        {loading ? '批量铸造中...' : '批量铸造 NFT'}
      </button>
    </div>
  );
};

export default NftBatchMint;
```

### 4.8 NFT 画廊组件

**文件**: `src/components/web3/NftGallery.tsx`

```tsx
import React, { useState, useEffect } from 'react';
import { nftService } from '../../services/nftService';
import { web3Service } from '../../services/web3Service';
import NftDetail from './NftDetail';

const NftGallery: React.FC = () => {
  const [nfts, setNfts] = useState<Array<{ tokenId: number; tokenURI: string; metadata: any }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedNft, setSelectedNft] = useState<{ tokenId: number; metadata: any } | null>(null);

  const loadNfts = async () => {
    try {
      setLoading(true);
      setError('');

      // 检查钱包连接
      try {
        await web3Service.getCurrentAccount();
      } catch {
        setError('请先连接钱包');
        return;
      }

      // 获取用户的 NFTs
      const userNfts = await nftService.getUserNfts();

      // 获取每个 NFT 的元数据
      const nftsWithMetadata = await Promise.all(
        userNfts.map(async (nft) => {
          try {
            const metadata = await nftService.getNftDetails(nft.tokenId);
            return {
              tokenId: nft.tokenId,
              tokenURI: nft.tokenURI,
              metadata
            };
          } catch {
            return {
              tokenId: nft.tokenId,
              tokenURI: nft.tokenURI,
              metadata: null
            };
          }
        })
      );

      setNfts(nftsWithMetadata);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNfts();
  }, []);

  return (
    <div className="nft-gallery">
      <h2 className="text-2xl font-bold mb-6">我的情绪 NFT</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="mb-4">
        <button
          onClick={loadNfts}
          disabled={loading}
          className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition duration-300 disabled:opacity-50"
        >
          {loading ? '加载中...' : '刷新 NFT'}
        </button>
      </div>

      {nfts.length === 0 && !loading && !error ? (
        <div className="text-center py-10">
          <p className="text-gray-500">还没有 NFT，快去铸造吧！</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {nfts.map((nft) => (
            <div
              key={nft.tokenId}
              className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition duration-300 cursor-pointer"
              onClick={() => nft.metadata && setSelectedNft({ tokenId: nft.tokenId, metadata: nft.metadata })}
            >
              {nft.metadata?.image && (
                <div className="h-48 overflow-hidden">
                  <img
                    src={nft.metadata.image}
                    alt={nft.metadata.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-4">
                <h3 className="font-medium mb-2">{nft.metadata?.name || `NFT #${nft.tokenId}`}</h3>
                <p className="text-sm text-gray-500 mb-2">
                  {nft.metadata?.description?.substring(0, 50)}...
                </p>
                <p className="text-xs text-gray-400">
                  Token ID: {nft.tokenId}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedNft && (
        <NftDetail
          nft={selectedNft}
          onClose={() => setSelectedNft(null)}
        />
      )}
    </div>
  );
};

export default NftGallery;
```

### 4.9 NFT 详情组件

**文件**: `src/components/web3/NftDetail.tsx`

```tsx
import React from 'react';

interface NftDetailProps {
  nft: { tokenId: number; metadata: any };
  onClose: () => void;
}

const NftDetail: React.FC<NftDetailProps> = ({ nft, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-medium">NFT 详情</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        
        <div className="p-4">
          {nft.metadata.image && (
            <div className="mb-4">
              <img
                src={nft.metadata.image}
                alt={nft.metadata.name}
                className="w-full h-64 object-cover rounded-md"
              />
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-1">名称</h4>
              <p>{nft.metadata.name}</p>
            </div>
            
            <div>
              <h4 className="font-medium mb-1">描述</h4>
              <p className="text-gray-600">{nft.metadata.description}</p>
            </div>
            
            <div>
              <h4 className="font-medium mb-1">Token ID</h4>
              <p>{nft.tokenId}</p>
            </div>
            
            {nft.metadata.attributes && nft.metadata.attributes.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">属性</h4>
                <div className="grid grid-cols-2 gap-2">
                  {nft.metadata.attributes.map((attr: any, index: number) => (
                    <div key={index} className="bg-gray-50 p-2 rounded">
                      <p className="text-sm font-medium">{attr.trait_type}</p>
                      <p className="text-sm text-gray-600">{attr.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded-md transition duration-300"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

export default NftDetail;
```

### 4.10 交易状态组件

**文件**: `src/components/common/TransactionStatus.tsx`

```tsx
import React from 'react';

interface TransactionStatusProps {
  status: 'pending' | 'success' | 'error';
  message: string;
  transactionHash?: string;
}

const TransactionStatus: React.FC<TransactionStatusProps> = ({ status, message, transactionHash }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 border-yellow-400 text-yellow-700';
      case 'success':
        return 'bg-green-100 border-green-400 text-green-700';
      case 'error':
        return 'bg-red-100 border-red-400 text-red-700';
      default:
        return 'bg-gray-100 border-gray-400 text-gray-700';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      default:
        return 'ℹ️';
    }
  };

  return (
    <div className={`${getStatusColor()} border px-4 py-3 rounded mb-4 flex items-start`}>
      <div className="mr-3 mt-0.5">
        {getStatusIcon()}
      </div>
      <div>
        <p>{message}</p>
        {transactionHash && (
          <p className="text-sm mt-1">
            交易哈希: {transactionHash}
          </p>
        )}
      </div>
    </div>
  );
};

export default TransactionStatus;
```

## 5. 集成到主应用

### 5.1 路由配置

**文件**: `src/App.tsx`

```tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './components/Home';
import WalletConnect from './components/web3/WalletConnect';
import NftMint from './components/web3/NftMint';
import NftBatchMint from './components/web3/NftBatchMint';
import NftGallery from './components/web3/NftGallery';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* 导航栏 */}
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <Link to="/" className="text-xl font-semibold text-gray-900">
                  情绪博物馆
                </Link>
                <div className="ml-10 flex items-center space-x-4">
                  <Link to="/" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                    首页
                  </Link>
                  <Link to="/nft/mint" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                    铸造 NFT
                  </Link>
                  <Link to="/nft/batch-mint" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                    批量铸造
                  </Link>
                  <Link to="/nft/gallery" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                    我的 NFT
                  </Link>
                </div>
              </div>
              <div className="flex items-center">
                <WalletConnect />
              </div>
            </div>
          </div>
        </nav>

        {/* 主要内容 */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/nft/mint" element={<NftMint />} />
            <Route path="/nft/batch-mint" element={<NftBatchMint />} />
            <Route path="/nft/gallery" element={<NftGallery />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
```

## 6. 部署和配置

### 6.1 环境变量

**文件**: `.env`

```
# IPFS Pinata API 密钥
REACT_APP_PINATA_API_KEY=your-pinata-api-key
REACT_APP_PINATA_SECRET_API_KEY=your-pinata-secret-api-key

# Infura API 密钥
REACT_APP_INFURA_API_KEY=your-infura-api-key

# NFT 合约地址
REACT_APP_ETHEREUM_NFT_CONTRACT=0xYourEthereumNFTContractAddress
REACT_APP_POLYGON_NFT_CONTRACT=0xYourPolygonNFTContractAddress
REACT_APP_ARBITRUM_NFT_CONTRACT=0xYourArbitrumNFTContractAddress
REACT_APP_OPTIMISM_NFT_CONTRACT=0xYourOptimismNFTContractAddress
REACT_APP_BASE_NFT_CONTRACT=0xYourBaseNFTContractAddress

# 测试网络合约地址
REACT_APP_SEPOLIA_NFT_CONTRACT=0xYourSepoliaNFTContractAddress
REACT_APP_MUMBAI_NFT_CONTRACT=0xYourMumbaiNFTContractAddress
```

### 6.2 智能合约

**文件**: `contracts/EmotionNFT.sol`

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract EmotionNFT is ERC721, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    constructor() ERC721("Emotion Museum NFT", "EMOTION") {}

    function mint(address to, string memory tokenURI) public onlyOwner returns (uint256) {
        _tokenIdCounter.increment();
        uint256 tokenId = _tokenIdCounter.current();
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        return tokenId;
    }

    function batchMint(address to, string[] memory tokenURIs) public onlyOwner returns (uint256[]) {
        uint256[] memory tokenIds = new uint256[](tokenURIs.length);
        for (uint256 i = 0; i < tokenURIs.length; i++) {
            tokenIds[i] = mint(to, tokenURIs[i]);
        }
        return tokenIds;
    }
}
```

## 7. 测试计划

### 7.1 功能测试

1. **钱包连接测试**
   - 测试连接 MetaMask 钱包
   - 测试连接 WalletConnect 钱包
   - 测试切换不同网络

2. **NFT 铸造测试**
   - 测试铸造单个 NFT
   - 测试批量铸造 NFT
   - 测试铸造失败的错误处理

3. **NFT 管理测试**
   - 测试查看 NFT 画廊
   - 测试查看 NFT 详情
   - 测试交易状态跟踪

### 7.2 网络测试

1. **主网测试**
   - Ethereum 主网
   - Polygon 主网
   - Arbitrum 主网
   - Optimism 主网
   - Base 主网

2. **测试网测试**
   - Sepolia 测试网
   - Mumbai 测试网

### 7.3 性能测试

1. **批量铸造性能**
   - 测试批量铸造 10 个 NFT 的时间
   - 测试批量铸造 50 个 NFT 的时间

2. **IPFS 上传性能**
   - 测试不同大小图片的上传时间
   - 测试元数据上传时间

## 8. 风险评估

| 风险 | 可能性 | 影响 | 缓解措施 |
|------|--------|------|----------|
| IPFS 上传失败 | 中 | 高 | 实现重试机制，添加错误处理 |
| 区块链网络拥堵 | 中 | 中 | 显示交易状态，提供交易哈希查询 |
| 合约执行失败 | 低 | 高 | 详细的错误处理，提供清晰的错误信息 |
| 钱包连接问题 | 高 | 高 | 支持多种钱包，提供详细的连接指南 |
| 元数据丢失 | 低 | 中 | 本地备份元数据，定期检查 IPFS 链接 |

## 9. 成功指标

- [ ] 钱包连接成功率 ≥ 95%
- [ ] NFT 铸造成功率 ≥ 98%
- [ ] 批量铸造支持 ≥ 50 个 NFT
- [ ] IPFS 上传时间 ≤ 10 秒
- [ ] 交易确认时间 ≤ 30 秒（测试网）
- [ ] 用户满意度评分 ≥ 4.5/5

## 10. 后续维护

- 定期更新合约地址
- 监控 IPFS 链接可用性
- 支持新的区块链网络
- 优化前端性能
- 添加更多 NFT 功能（如质押、交易等）
