// API service to interact with our backend

const API_URL = '/api';

// Helper function to handle fetch requests
const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers
  };
  
  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'An error occurred');
  }
  
  return response.json();
};

// Auth API calls
export const authApi = {
  register: (userData: { fullName: string; email: string; password: string }) => {
    return fetchWithAuth('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  },
  
  login: (credentials: { email: string; password: string }) => {
    return fetchWithAuth('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  }
};

// User API calls
export const userApi = {
  getProfile: () => {
    return fetchWithAuth('/user/profile');
  }
};
