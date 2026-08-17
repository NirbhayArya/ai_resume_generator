import axios from 'axios';

// Environment variable configuration strictly adhering to specifications
const getBaseUrl = () => {
  const envUrl = import.meta.env.VITE_APP_URL;
  if (envUrl) {
    // Ensure no trailing slash
    return envUrl.replace(/\/$/, '');
  }
  return 'http://localhost:8000';
};

export const API_URL = getBaseUrl();

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Accept': 'application/json',
  },
  timeout: 60000, // 60s timeout for AI generation endpoints
});

// Request interceptor to attach JWT bearer token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for centralized error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      // Network error or backend offline
      const customError = new Error(
        `Unable to reach backend server at ${API_URL}. Please ensure the API is running.`
      );
      (customError as any).isNetworkError = true;
      return Promise.reject(customError);
    }

    const { status, data } = error.response;

    if (status === 401) {
      // Unauthorized - clear token
      localStorage.removeItem('access_token');
      // Dispatch custom event so AuthContext can logout smoothly
      window.dispatchEvent(new Event('auth:unauthorized'));
    }

    // Extract detail message from FastAPI standard error response format
    let errorMessage = 'An unexpected error occurred.';
    if (typeof data?.detail === 'string') {
      errorMessage = data.detail;
    } else if (Array.isArray(data?.detail) && data.detail.length > 0) {
      errorMessage = data.detail.map((err: any) => err.msg || JSON.stringify(err)).join(', ');
    } else if (data?.message) {
      errorMessage = data.message;
    } else if (status === 404) {
      errorMessage = 'Requested resource not found.';
    } else if (status === 422) {
      errorMessage = 'Invalid input data provided.';
    } else if (status === 500) {
      errorMessage = 'Server error occurred. Please try again later.';
    }

    const customError = new Error(errorMessage);
    (customError as any).status = status;
    (customError as any).data = data;
    return Promise.reject(customError);
  }
);

export default apiClient;
