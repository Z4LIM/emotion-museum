import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import letterService from '../services/letterService';

const CreateLetter: React.FC = () => {
  const [receiverEmail, setReceiverEmail] = useState('');
  const [content, setContent] = useState('');
  const [receiveTime, setReceiveTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    if (!receiverEmail || !content || !receiveTime) {
      setError('请填写所有必填字段');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await letterService.createLetter({ receiverEmail, content, receiveTime }, token);
      setSuccess('信笺创建成功！');
      // 重置表单
      setReceiverEmail('');
      setContent('');
      setReceiveTime('');
      // 3秒后跳转到信笺列表
      setTimeout(() => {
        navigate('/letters');
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.msg || '创建信笺失败');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">写一封时光信笺</h1>
      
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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="receiverEmail" className="block text-sm font-medium text-gray-700 mb-1">
            接收者邮箱
          </label>
          <input
            type="email"
            id="receiverEmail"
            value={receiverEmail}
            onChange={(e) => setReceiverEmail(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入接收者的邮箱地址"
            required
          />
        </div>

        <div>
          <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
            信笺内容
          </label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={8}
            placeholder="写下你想对未来说的话..."
            required
          />
        </div>

        <div>
          <label htmlFor="receiveTime" className="block text-sm font-medium text-gray-700 mb-1">
            收信时间
          </label>
          <input
            type="datetime-local"
            id="receiveTime"
            value={receiveTime}
            onChange={(e) => setReceiveTime(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            min={new Date().toISOString().slice(0, 16)}
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            设定信笺的送达时间，到达时间后对方才能查看
          </p>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '创建中...' : '创建信笺'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateLetter;