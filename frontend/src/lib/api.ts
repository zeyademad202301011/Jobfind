import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { AuthResponse, ApiResponse, Job, User, Message, Favorite, JobApplication, JobApplicationStats, UpdateApplicationStatusData } from '@/types';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: '/api/v1',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log('🔐 Adding token to request:', token.substring(0, 20) + '...');
        } else {
          console.log('⚠️ No token found in localStorage');
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error) => {
        console.log('🚨 API Error:', error.response?.status, error.response?.data);
        if (error.response?.status === 401) {
          console.log('🔒 401 Unauthorized - Token expired or invalid');
          // Token expired or invalid
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
          // Only redirect if not already on login page
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(data: { name: string; email: string; password: string; role: string }): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/register', data);
    return response.data;
  }

  async login(data: { email: string; password: string }): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/login', data);
    return response.data;
  }

  async logout(): Promise<void> {
    await this.client.post('/auth/logout');
  }

  async getProfile(): Promise<ApiResponse<any>> {
    const response = await this.client.get<ApiResponse<any>>('/profile');
    return response.data;
  }

  async updateProfile(data: any): Promise<ApiResponse<any>> {
    const response = await this.client.put<ApiResponse<any>>('/profile', data);
    return response.data;
  }

  async uploadProfilePhoto(photo: File): Promise<ApiResponse<any>> {
    const formData = new FormData();
    formData.append('photo', photo);

    const response = await this.client.post<ApiResponse<any>>('/profile/photo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async getPublicProfile(id: string): Promise<ApiResponse<any>> {
    const response = await this.client.get<ApiResponse<any>>(`/profile/${id}`);
    return response.data;
  }

  // Job endpoints
  async getJobs(params?: Record<string, any>): Promise<ApiResponse<Job[]>> {
    const response = await this.client.get<ApiResponse<Job[]>>('/properties', { params });
    return response.data;
  }

  async getJob(id: string): Promise<ApiResponse<any>> {
    const response = await this.client.get<ApiResponse<any>>(`/properties/${id}`);
    return response.data;
  }

  async createJob(data: FormData): Promise<ApiResponse<any>> {
    const response = await this.client.post<ApiResponse<any>>('/properties', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async updateJob(id: string, data: FormData): Promise<ApiResponse<any>> {
    const response = await this.client.put<ApiResponse<any>>(`/properties/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async deleteJob(id: string): Promise<void> {
    await this.client.delete(`/properties/${id}`);
  }

  // Favorite endpoints
  async getFavorites(): Promise<ApiResponse<any[]>> {
    const response = await this.client.get<ApiResponse<any[]>>('/favorites');
    return response.data;
  }

  async addFavorite(jobId: string): Promise<ApiResponse<any>> {
    const response = await this.client.post<ApiResponse<any>>('/favorites', { job_id: jobId });
    return response.data;
  }

  async removeFavorite(id: string): Promise<void> {
    await this.client.delete(`/favorites/${id}`);
  }

  // Message endpoints
  async getMessages(): Promise<ApiResponse<any[]>> {
    const response = await this.client.get<ApiResponse<any[]>>('/messages');
    return response.data;
  }

  async sendMessage(data: { receiver_id: string; job_id?: string; content: string }): Promise<ApiResponse<any>> {
    const response = await this.client.post<ApiResponse<any>>('/messages', data);
    return response.data;
  }

  // File upload endpoints
  async uploadFiles(files: File[], type: string, jobId?: string): Promise<ApiResponse<string[]>> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files[]', file);
    });
    formData.append('type', type);
    if (jobId) {
      formData.append('job_id', jobId);
    }

    const response = await this.client.post<ApiResponse<string[]>>('/files/batch', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  // Admin endpoints
  async getAdminUsers(): Promise<ApiResponse<User[]>> {
    const response = await this.client.get<ApiResponse<User[]>>('/admin/users');
    return response.data;
  }

  async getAdminJobs(): Promise<ApiResponse<Job[]>> {
    const response = await this.client.get<ApiResponse<Job[]>>('/admin/jobs');
    return response.data;
  }

  async getAdminMessages(): Promise<ApiResponse<Message[]>> {
    const response = await this.client.get<ApiResponse<Message[]>>('/admin/messages');
    return response.data;
  }

  async getAdminFavorites(): Promise<ApiResponse<Favorite[]>> {
    const response = await this.client.get<ApiResponse<Favorite[]>>('/admin/favorites');
    return response.data;
  }

  async getAdminStats(): Promise<ApiResponse<any>> {
    const response = await this.client.get<ApiResponse<any>>('/admin/stats');
    return response.data;
  }

  // Job Application endpoints
  async getApplications(status?: string): Promise<ApiResponse<JobApplication[]>> {
    const params = status ? { status } : {};
    const response = await this.client.get<ApiResponse<JobApplication[]>>('/applications', { params });
    return response.data;
  }

  async submitApplication(data: FormData): Promise<ApiResponse<JobApplication>> {
    const response = await this.client.post<ApiResponse<JobApplication>>('/applications', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async getApplication(id: string): Promise<ApiResponse<JobApplication>> {
    const response = await this.client.get<ApiResponse<JobApplication>>(`/applications/${id}`);
    return response.data;
  }

  async updateApplicationStatus(id: string, data: UpdateApplicationStatusData): Promise<ApiResponse<JobApplication>> {
    const response = await this.client.put<ApiResponse<JobApplication>>(`/applications/${id}/status`, data);
    return response.data;
  }

  async withdrawApplication(id: string): Promise<void> {
    await this.client.delete(`/applications/${id}/withdraw`);
  }

  async getJobApplications(jobId: string, status?: string): Promise<ApiResponse<JobApplication[]>> {
    const params = status ? { status } : {};
    const response = await this.client.get<ApiResponse<JobApplication[]>>(`/jobs/${jobId}/applications`, { params });
    return response.data;
  }

  async getApplicationStats(): Promise<ApiResponse<JobApplicationStats>> {
    const response = await this.client.get<ApiResponse<JobApplicationStats>>('/applications/stats');
    return response.data;
  }

  // Admin delete endpoints
  async deleteUser(userId: string): Promise<void> {
    await this.client.delete(`/admin/users/${userId}`);
  }

  async deleteAdminJob(jobId: string): Promise<void> {
    await this.client.delete(`/admin/jobs/${jobId}`);
  }

  async deleteMessage(messageId: string): Promise<void> {
    await this.client.delete(`/admin/messages/${messageId}`);
  }

  async deleteFavorite(favoriteId: string): Promise<void> {
    await this.client.delete(`/admin/favorites/${favoriteId}`);
  }

  // Admin user management
  async getAdminUser(userId: string): Promise<ApiResponse<User>> {
    const response = await this.client.get<ApiResponse<User>>(`/admin/users/${userId}`);
    return response.data;
  }

  async updateAdminUser(userId: string, data: Partial<User>): Promise<ApiResponse<User>> {
    const response = await this.client.put<ApiResponse<User>>(`/admin/users/${userId}`, data);
    return response.data;
  }

  // Admin job management
  async getAdminJob(jobId: string): Promise<ApiResponse<Job>> {
    const response = await this.client.get<ApiResponse<Job>>(`/admin/jobs/${jobId}`);
    return response.data;
  }

  async updateAdminJob(jobId: string, data: Partial<Job>): Promise<ApiResponse<Job>> {
    const response = await this.client.put<ApiResponse<Job>>(`/admin/jobs/${jobId}`, data);
    return response.data;
  }
}

export const apiClient = new ApiClient();
export default apiClient;

