import api from '../utils/api';
import { handleError } from '../utils/errorHandler';
import logger from '../utils/logger';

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

interface CreateLetterData {
  receiverEmail: string;
  content: string;
  receiveTime: string;
}

interface ReplyData {
  replyContent: string;
}

const letterService = {
  // 创建信笺
  createLetter: async (data: CreateLetterData, token: string): Promise<{ msg: string; letter: Letter }> => {
    try {
      const response = await api.post('/letters/create', data, {
        headers: {
          'x-auth-token': token
        }
      });
      return response.data;
    } catch (error) {
      const handledError = handleError(error, '创建信笺失败');
      logger.error('创建信笺失败', { error: handledError, data });
      throw handledError;
    }
  },

  // 获取用户的所有信笺
  getMyLetters: async (token: string): Promise<Letter[]> => {
    try {
      const response = await api.get('/letters/my', {
        headers: {
          'x-auth-token': token
        }
      });
      return response.data;
    } catch (error) {
      const handledError = handleError(error, '获取信笺列表失败');
      logger.error('获取信笺列表失败', { error: handledError });
      throw handledError;
    }
  },

  // 获取信笺详情
  getLetterById: async (id: string, token: string): Promise<Letter> => {
    try {
      const response = await api.get(`/letters/${id}`, {
        headers: {
          'x-auth-token': token
        }
      });
      return response.data;
    } catch (error) {
      const handledError = handleError(error, '获取信笺详情失败');
      logger.error('获取信笺详情失败', { error: handledError, id });
      throw handledError;
    }
  },

  // 回复信笺
  replyToLetter: async (id: string, data: ReplyData, token: string): Promise<{ msg: string; letter: Letter }> => {
    try {
      const response = await api.post(`/letters/${id}/reply`, data, {
        headers: {
          'x-auth-token': token
        }
      });
      return response.data;
    } catch (error) {
      const handledError = handleError(error, '回复信笺失败');
      logger.error('回复信笺失败', { error: handledError, id, data });
      throw handledError;
    }
  },

  // 获取未读信笺数量
  getUnreadCount: async (token: string): Promise<{ count: number }> => {
    try {
      const response = await api.get('/letters/unread/count', {
        headers: {
          'x-auth-token': token
        }
      });
      return response.data;
    } catch (error) {
      const handledError = handleError(error, '获取未读信笺数量失败');
      logger.error('获取未读信笺数量失败', { error: handledError });
      throw handledError;
    }
  }
};

export default letterService;