import apiClient from './axiosConfig';

// POST /api/v1/auth/login -> { token, username, rol }
export const authService = {
  login: async (username, password) => {
    const { data } = await apiClient.post('/auth/login', { username, password });
    return data;
  },
};
