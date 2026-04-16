import React, { useState } from 'react';
import axios from 'axios';

interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes?: Array<{
    trait_type: string;
    value: string | number;
  }>;
}

const NFT: React.FC = () => {
  // 单个NFT铸造状态
  const [singleMintData, setSingleMintData] = useState<{
    to: string;
    metadata: NFTMetadata;
  }>({
    to: '',
    metadata: {
      name: '',
      description: '',
      image: '',
      attributes: []
    }
  });
  
  // 批量NFT铸造状态
  const [batchMintData, setBatchMintData] = useState<{
    to: string;
    metadataArray: NFTMetadata[];
  }>({
    to: '',
    metadataArray: [
      {
        name: '',
        description: '',
        image: '',
        attributes: []
      }
    ]
  });
  
  // 交易状态跟踪
  const [transactionHash, setTransactionHash] = useState('');
  const [transactionStatus, setTransactionStatus] = useState<any>(null);
  
  // 通用状态
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // 处理单个NFT铸造
  const handleSingleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await axios.post('/api/nft/mint', singleMintData);
      setSuccess(`NFT铸造成功！Token ID: ${response.data.tokenId}`);
      setTransactionHash(response.data.transactionHash);
    } catch (err) {
      setError(err instanceof Error ? err.message : '铸造NFT失败');
    } finally {
      setLoading(false);
    }
  };

  // 处理批量NFT铸造
  const handleBatchMint = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await axios.post('/api/nft/mint-batch', batchMintData);
      setSuccess(`批量NFT铸造成功！Token IDs: ${response.data.tokenIds.join(', ')}`);
      setTransactionHash(response.data.transactionHash);
    } catch (err) {
      setError(err instanceof Error ? err.message : '批量铸造NFT失败');
    } finally {
      setLoading(false);
    }
  };

  // 处理交易状态跟踪
  const handleTrackTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await axios.get(`/api/nft/transaction/${transactionHash}`);
      setTransactionStatus(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '跟踪交易状态失败');
    } finally {
      setLoading(false);
    }
  };

  // 添加批量铸造的NFT
  const addNFTToBatch = () => {
    setBatchMintData(prev => ({
      ...prev,
      metadataArray: [...prev.metadataArray, {
        name: '',
        description: '',
        image: '',
        attributes: []
      }]
    }));
  };

  // 更新批量铸造的NFT
  const updateBatchNFT = (index: number, field: string, value: string) => {
    setBatchMintData(prev => {
      const newMetadataArray = [...prev.metadataArray];
      newMetadataArray[index] = {
        ...newMetadataArray[index],
        [field]: value
      };
      return {
        ...prev,
        metadataArray: newMetadataArray
      };
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">NFT铸造</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}

      {/* 单个NFT铸造 */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">单个NFT铸造</h2>
        <form onSubmit={handleSingleMint} className="space-y-4">
          <div>
            <label htmlFor="to" className="block text-sm font-medium text-gray-700 mb-1">
              接收地址
            </label>
            <input
              type="text"
              id="to"
              value={singleMintData.to}
              onChange={(e) => setSingleMintData(prev => ({ ...prev, to: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              NFT名称
            </label>
            <input
              type="text"
              id="name"
              value={singleMintData.metadata.name}
              onChange={(e) => setSingleMintData(prev => ({
                ...prev,
                metadata: { ...prev.metadata, name: e.target.value }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              描述
            </label>
            <textarea
              id="description"
              value={singleMintData.metadata.description}
              onChange={(e) => setSingleMintData(prev => ({
                ...prev,
                metadata: { ...prev.metadata, description: e.target.value }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <div>
            <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
              图片URL
            </label>
            <input
              type="text"
              id="image"
              value={singleMintData.metadata.image}
              onChange={(e) => setSingleMintData(prev => ({
                ...prev,
                metadata: { ...prev.metadata, image: e.target.value }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition duration-300"
            disabled={loading}
          >
            {loading ? '铸造中...' : '铸造NFT'}
          </button>
        </form>
      </div>

      {/* 批量NFT铸造 */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">批量NFT铸造</h2>
          <button
            onClick={addNFTToBatch}
            className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1 rounded-md text-sm font-medium"
          >
            添加NFT
          </button>
        </div>
        
        <form onSubmit={handleBatchMint} className="space-y-4">
          <div>
            <label htmlFor="batch-to" className="block text-sm font-medium text-gray-700 mb-1">
              接收地址
            </label>
            <input
              type="text"
              id="batch-to"
              value={batchMintData.to}
              onChange={(e) => setBatchMintData(prev => ({ ...prev, to: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          {batchMintData.metadataArray.map((nft, index) => (
            <div key={index} className="border border-gray-200 rounded-md p-4">
              <h3 className="text-sm font-medium text-gray-700 mb-3">NFT #{index + 1}</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    名称
                  </label>
                  <input
                    type="text"
                    value={nft.name}
                    onChange={(e) => updateBatchNFT(index, 'name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    描述
                  </label>
                  <textarea
                    value={nft.description}
                    onChange={(e) => updateBatchNFT(index, 'description', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    图片URL
                  </label>
                  <input
                    type="text"
                    value={nft.image}
                    onChange={(e) => updateBatchNFT(index, 'image', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
            </div>
          ))}
          
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition duration-300"
            disabled={loading}
          >
            {loading ? '批量铸造中...' : '批量铸造NFT'}
          </button>
        </form>
      </div>

      {/* 交易状态跟踪 */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">交易状态跟踪</h2>
        <form onSubmit={handleTrackTransaction} className="space-y-4">
          <div>
            <label htmlFor="transaction-hash" className="block text-sm font-medium text-gray-700 mb-1">
              交易哈希
            </label>
            <input
              type="text"
              id="transaction-hash"
              value={transactionHash}
              onChange={(e) => setTransactionHash(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition duration-300"
            disabled={loading}
          >
            {loading ? '查询中...' : '查询交易状态'}
          </button>
        </form>
        
        {transactionStatus && (
          <div className="mt-4 p-4 border border-gray-200 rounded-md">
            <h3 className="text-sm font-medium text-gray-700 mb-2">交易状态</h3>
            <div className="space-y-2">
              <p><span className="font-medium">状态:</span> {transactionStatus.status}</p>
              <p><span className="font-medium">交易哈希:</span> {transactionStatus.transactionHash}</p>
              {transactionStatus.blockNumber && (
                <p><span className="font-medium">区块号:</span> {transactionStatus.blockNumber}</p>
              )}
              {transactionStatus.confirmations && (
                <p><span className="font-medium">确认数:</span> {transactionStatus.confirmations}</p>
              )}
              {transactionStatus.message && (
                <p><span className="font-medium">消息:</span> {transactionStatus.message}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NFT;