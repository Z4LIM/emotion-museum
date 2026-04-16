import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import letterService from '../services/letterService';
import { safeDisplay } from '../utils/sanitize';

interface Letter {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  sendTime: string;
  receiveTime: string;
  status: string;
  replyContent: string | null;
  replyTime: string | null;
  readTime?: string;
}

const LetterDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [letter, setLetter] = useState<Letter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [replying, setReplying] = useState(false);
  const [replySuccess, setReplySuccess] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || !id) {
      navigate('/login');
      return;
    }

    const fetchLetter = async () => {
      try {
        setLoading(true);
        const data = await letterService.getLetterById(id, token);
        setLetter(data);
      } catch (err: any) {
        setError(err.response?.data?.msg || '获取信笺失败');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchLetter();
  }, [id, navigate]);

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token || !id || !letter) {
      return;
    }

    if (!replyContent) {
      setError('请填写回复内容');
      return;
    }

    try {
      setReplying(true);
      setError(null);
      const data = await letterService.replyToLetter(id, { replyContent }, token);
      setLetter(data.letter);
      setReplyContent('');
      setReplySuccess('回复成功！');
    } catch (err: any) {
      setError(err.response?.data?.msg || '回复失败');
      console.error(err);
    } finally {
      setReplying(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN');
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '待送达';
      case 'delivered':
        return '已送达';
      case 'read':
        return '已读';
      case 'replied':
        return '已回复';
      default:
        return status;
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">加载中...</div>;
  }

  if (error || !letter) {
    return <div className="text-red-500 text-center py-8">{error || '信笺不存在'}</div>;
  }

  const isSender = letter.senderId === localStorage.getItem('userId');
  const canReply = !isSender && letter.status === 'delivered' || letter.status === 'read';

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="flex items-center mb-6">
        <Link to="/letters" className="text-blue-500 hover:text-blue-600 mr-4">
          ← 返回信笺列表
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">信笺详情</h1>
      </div>

      {replySuccess && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {replySuccess}
        </div>
      )}

      <div className="border rounded-lg p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="font-semibold text-lg mb-2">
              {isSender ? '发给：' : '来自：'} 匿名用户
            </h2>
            <div className="text-sm text-gray-600 space-y-1">
              <p>发送时间：{formatDate(letter.sendTime)}</p>
              <p>收信时间：{formatDate(letter.receiveTime)}</p>
              {letter.readTime && <p>阅读时间：{formatDate(letter.readTime)}</p>}
              {letter.replyTime && <p>回复时间：{formatDate(letter.replyTime)}</p>}
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${letter.status === 'delivered' ? 'bg-blue-100 text-blue-800' : letter.status === 'read' ? 'bg-green-100 text-green-800' : letter.status === 'replied' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}`}>
            {getStatusText(letter.status)}
          </span>
        </div>

        <div className="mb-6">
          <h3 className="font-medium text-gray-700 mb-2">信笺内容</h3>
          <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
            <p className="text-gray-800 whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: safeDisplay(letter.content) }}></p>
          </div>
        </div>

        {letter.replyContent && (
          <div className="mb-6">
            <h3 className="font-medium text-gray-700 mb-2">回复内容</h3>
            <div className="bg-blue-50 p-4 rounded-md border border-blue-200">
              <p className="text-gray-800 whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: safeDisplay(letter.replyContent) }}></p>
            </div>
          </div>
        )}

        {canReply && (
          <div className="mt-8">
            <h3 className="font-medium text-gray-700 mb-4">回复信笺</h3>
            <form onSubmit={handleReply}>
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
                placeholder="写下你的回复..."
                required
              />
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={replying}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {replying ? '回复中...' : '回复'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default LetterDetail;