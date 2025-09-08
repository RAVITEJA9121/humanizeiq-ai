import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  AuthProvidersResponse,
  AuthResponse,
  MeResponse,
  LogoutResponse,
  FolderContents,
  CreateFolderRequest,
  CreateFolderResponse,
  UploadFileRequest,
  UploadFileResponse,
  FileDetails,
  DownloadResponse,
  PreviewResponse,
  FileMetadata,
  ApiError,
} from '@/types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle errors
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('access_token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        
        const apiError: ApiError = {
          message: error.response?.data?.message || error.message || 'An error occurred',
          status: error.response?.status || 500,
          details: error.response?.data,
        };
        
        return Promise.reject(apiError);
      }
    );
  }

  // Auth endpoints
  async getAuthProviders(): Promise<AuthProvidersResponse> {
    const response = await this.api.get('/auth/providers');
    return response.data;
  }

  async getMe(): Promise<MeResponse> {
    const response = await this.api.get('/auth/me');
    return response.data;
  }

  async logout(): Promise<LogoutResponse> {
    const response = await this.api.post('/auth/logout');
    return response.data;
  }

  async handleMicrosoftCallback(code: string): Promise<AuthResponse> {
    const response = await this.api.get(`/auth/microsoft/callback?code=${code}`);
    return response.data;
  }

  async handleGoogleCallback(code: string): Promise<AuthResponse> {
    const response = await this.api.get(`/auth/google/callback?code=${code}`);
    return response.data;
  }

  // The login URLs are now handled by direct redirection to the backend endpoints

  // Folder endpoints
  async getRootFolder(): Promise<FolderContents> {
    const response = await this.api.get('/folders/root');
    return response.data;
  }

  async getFolderContents(folderId: string): Promise<FolderContents> {
    const response = await this.api.get(`/folders/${folderId}/contents`);
    return response.data;
  }

  async createFolder(data: CreateFolderRequest): Promise<CreateFolderResponse> {
    const response = await this.api.post('/folders/', null, {
      params: {
        name: data.name,
        ...(data.parent_id && { parent_id: data.parent_id }),
      },
    });
    return response.data;
  }

  // File endpoints
  async uploadFile(data: UploadFileRequest): Promise<UploadFileResponse> {
    const formData = new FormData();
    formData.append('file', data.file as unknown as Blob);
    
    const response = await this.api.post('/files/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      params: {
        ...(data.folder_id && { folder_id: data.folder_id }),
      },
    });
    return response.data;
  }

  async getFileDetails(fileId: string): Promise<FileDetails> {
    const response = await this.api.get(`/files/${fileId}`);
    return response.data;
  }

  async getFileDownload(fileId: string): Promise<DownloadResponse> {
    const response = await this.api.get(`/files/${fileId}/download`);
    return response.data;
  }

  async getFilePreview(fileId: string): Promise<PreviewResponse> {
    const response = await this.api.get(`/files/${fileId}/preview`);
    return response.data;
  }

  async getFileMetadata(fileId: string): Promise<FileMetadata> {
    const response = await this.api.get(`/files/${fileId}/metadata`);
    return response.data;
  }

  // Utility method to get login URL for a provider
  getProviderLoginUrl(providerName: string): string {
    return `${this.api.defaults.baseURL}/auth/${providerName}/login`;
  }
}

export const apiService = new ApiService();
