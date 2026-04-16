import axios from 'axios';

const API_URL = 'http://localhost:3001/api/auth';

interface RegisterResponse {
  user: {
    id: string;
    name: string;
    email: string;
  };
  token: string;
}

interface LoginResponse {
  user: {
    id: string;
    name: string;
    email: string;
  };
  token: string;
}

const authService = {
  async register(name: string, email: string, password: string): Promise<RegisterResponse> {
    const response = await axios.post(`${API_URL}/register`, {
      name,
      email,
      password
    });
    return response.data;
  },

  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await axios.post(`${API_URL}/login`, {
      email,
      password
    });
    return response.data;
  }
};

export default authService;