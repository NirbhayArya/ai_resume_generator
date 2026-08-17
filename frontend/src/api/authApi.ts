import apiClient from './client';
import { AuthTokenResponse, RegisterRequest, RegisterResponse } from '../types/auth';

export const authApi = {
  register: async (credentials: RegisterRequest): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>('/auth/register', credentials, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  },

  login: async (username: string, password: string): Promise<AuthTokenResponse> => {
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);
    params.append('grant_type', 'password');
    params.append('scope', '');
    params.append('client_id', '');
    params.append('client_secret', '');

    const response = await apiClient.post<AuthTokenResponse>('/auth/token', params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  },

  verifyToken: async (): Promise<any> => {
    // Note: The generated OpenAPI currently shows a req query parameter on this endpoint if needed,
    // we handle simple GET and pass an optional empty req param if backend expects it.
    const response = await apiClient.get('/auth/verify-token');
    return response.data;
  },
};

export default authApi;
