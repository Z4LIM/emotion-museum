import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import letterService from '../services/letterService';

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
}

const LetterList: React.FC = () => {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchLetters = async () => {
      try {
        setLoading(true);
        const data = await letterService.getMyLetters(token);
        setLetters(data);
      } catch (err) {
        setError('获取信笺失败');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchLetters();
  }, [navigate]);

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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN');
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">加载中...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center py-8">{error}</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">我的信笺</h1>
        <Link 
          to="/letters/create" 
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition duration-300"
        >
          写新信
        </Link>
      </div>

      {letters.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>暂无信笺</p>
          <Link 
            to="/letters/create" 
            className="mt-4 inline-block bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition duration-300"
          >
            写第一封信
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {letters.map((letter) => (
            <div 
              key={letter.id} 
              className={`border rounded-lg p-4 transition duration-300 hover:shadow-md ${letter.status === 'delivered' ? 'border-blue-400 bg-blue-50' : 'border-gray-200'}`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">
                    {letter.senderId === localStorage.getItem('userId') ? '发给：' : '来自：'} 匿名用户
                  </h3>
                  <p className="text-gray-600 text-sm mt-1">
                    发送时间：{formatDate(letter.sendTime)}
                  </p>
                  <p className="text-gray-600 text-sm">
                    收信时间：{formatDate(letter.receiveTime)}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${letter.status === 'delivered' ? 'bg-blue-100 text-blue-800' : letter.status === 'read' ? 'bg-green-100 text-green-800' : letter.status === 'replied' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}`}>
                  {getStatusText(letter.status)}
                </span>
              </div>
              <p className="mt-3 text-gray-700 line-clamp-2">
                {letter.content}
              </p>
              <div className="mt-4 flex justify-end">
                <Link 
                  to={`/letters/${letter.id}`} 
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1 rounded transition duration-300"
                >
                  查看详情
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LetterList;