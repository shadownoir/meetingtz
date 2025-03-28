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
  },
  
  updateProfile: (profileData: { fullName: string }) => {
    return fetchWithAuth('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  },
  
  upgradeToPro: () => {
    return fetchWithAuth('/user/upgrade-to-pro', {
      method: 'POST'
    });
  }
};

// Timezone API calls
export interface Timezone {
  name: string;
  city: string;
  country: string;
  offset: string;
  identifier: string;
  workingHoursStart: string;
  workingHoursEnd: string;
  color?: string;
}

export interface TimezoneConfig {
  _id?: string;
  name: string;
  timezones: Timezone[];
  isDefault: boolean;
  user?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  defaultWorkingHoursStart: string;
  defaultWorkingHoursEnd: string;
  showWeekends: boolean;
  timeFormat: '12h' | '24h';
  notifications: boolean;
}

export const timezoneApi = {
  // Get all timezone configurations for the current user
  getConfigurations: () => {
    return fetchWithAuth('/timezone');
  },
  
  // Get a specific timezone configuration by ID
  getConfiguration: (id: string) => {
    return fetchWithAuth(`/timezone/${id}`);
  },
  
  // Create a new timezone configuration
  createConfiguration: (config: Omit<TimezoneConfig, '_id' | 'user' | 'createdAt' | 'updatedAt'>) => {
    return fetchWithAuth('/timezone', {
      method: 'POST',
      body: JSON.stringify(config)
    });
  },
  
  // Update an existing timezone configuration
  updateConfiguration: (id: string, config: Partial<TimezoneConfig>) => {
    return fetchWithAuth(`/timezone/${id}`, {
      method: 'PUT',
      body: JSON.stringify(config)
    });
  },
  
  // Delete a timezone configuration
  deleteConfiguration: (id: string) => {
    return fetchWithAuth(`/timezone/${id}`, {
      method: 'DELETE'
    });
  }
};

// User Settings API calls
export const userSettingsApi = {
  // Get user settings
  getSettings: () => {
    return fetchWithAuth('/user/settings');
  },
  
  // Update user settings
  updateSettings: (settings: UserSettings) => {
    return fetchWithAuth('/user/settings', {
      method: 'PUT',
      body: JSON.stringify(settings)
    });
  }
};

// Dashboard statistics API calls
export interface DashboardStats {
  savedTimezoneSetCount: number;
  recentSessionsCount: number;
  activeFavoritesCount: number;
  lastActiveDate?: string;
}

export const dashboardApi = {
  // Get dashboard statistics
  getStats: () => {
    return fetchWithAuth('/dashboard/stats');
  }
};
