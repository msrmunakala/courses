import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, 
});

// Request Interceptor to attach JWT
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AnalysisData {
  id?: string;
  filename: string;
  timestamp?: string;
  message: string;
  extracted_skills: Record<string, string[]>;
  scoring: {
    total_score: number;
    category_scores: Record<string, number>;
    suggestions: string[];
  };
  career_predictions: Array<{
    role: string;
    score: number;
    matched_skills: string[];
    explanation: string;
  }>;
  course_recommendations: Array<{
    skill: string;
    courses: Array<{
      title: string;
      platform: string;
      url: string;
    }>;
  }>;
}

export const registerUser = async (userData: any): Promise<User> => {
  const response = await apiClient.post<User>('/auth/register', userData);
  return response.data;
};

export const loginUser = async (email: string, password: string): Promise<string> => {
  const params = new URLSearchParams();
  params.append('username', email); // FastAPI OAuth2 expects 'username'
  params.append('password', password);

  const response = await apiClient.post('/auth/login', params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });
  
  const token = response.data.access_token;
  localStorage.setItem('token', token);
  return token;
};

export const getUserProfile = async (): Promise<User> => {
  const response = await apiClient.get<User>('/auth/me');
  return response.data;
};

export const updatePassword = async (passwordData: any): Promise<{message: string}> => {
  const response = await apiClient.put('/auth/password', passwordData);
  return response.data;
};

export const uploadResume = async (file: File): Promise<AnalysisData> => {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await apiClient.post<AnalysisData>('/upload/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error: any) {
    if (error.code === 'ECONNABORTED') {
      throw new Error('Analysis is taking longer than expected. Please try again.');
    }
    if (!error.response) {
      throw new Error('Server is unreachable. Please ensure the backend is running.');
    }
    throw new Error(error.response.data?.detail || 'An unexpected error occurred during analysis.');
  }
};

export const getHistory = async (): Promise<AnalysisData[]> => {
  const response = await apiClient.get<AnalysisData[]>('/upload/history');
  return response.data;
};

export const deleteResume = async (resumeId: string): Promise<{message: string}> => {
  const response = await apiClient.delete(`/upload/resume/${resumeId}`);
  return response.data;
};

export const getRisingBrainCourses = async (): Promise<any[]> => {
  const response = await apiClient.get<any[]>('/upload/risingbrain/courses');
  return response.data;
};

export default apiClient;
