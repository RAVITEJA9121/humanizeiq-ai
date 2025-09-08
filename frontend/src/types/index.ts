// Auth Types
export interface AuthProvider {
  name: string;
  display_name: string;
  login_url: string;
}

export interface AuthProvidersResponse {
  providers: AuthProvider[];
}

export interface User {
  id: string;
  display_name: string;
  email: string;
  provider: string;
  profile_picture: string;
  first_name: string | null;
  last_name: string | null;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface MeResponse {
  id: string;
  email: string;
  display_name: string;
  first_name: string | null;
  last_name: string | null;
  profile_picture: string;
  provider: string;
}

export interface LogoutResponse {
  message: string;
}

// File and Folder Types
export interface Folder {
  id: string;
  name: string;
  parent_id: string | null;
  type: 'folder';
  created_at: string;
}

export interface File {
  id: string;
  name: string;
  type: string;
  folder_id: string | null;
  s3_key: string;
  created_at: string;
  item_type: 'file';
}

export interface FolderContents {
  current_folder: Folder | null;
  folders: Folder[];
  files: File[];
  total_folders: number;
  total_files: number;
  total_items: number;
}

export interface CreateFolderRequest {
  name: string;
  parent_id?: string;
}

export interface CreateFolderResponse {
  message: string;
  folder_id: string;
}

export interface UploadFileRequest {
  file: File;
  folder_id?: string;
}

export interface UploadFileResponse {
  message: string;
  file_id: string;
}

export interface FileDetails {
  id: string;
  name: string;
  type: string;
  s3_key: string;
  created_at: string;
  folder: {
    id: string;
    name: string;
  } | null;
  owner: {
    id: string;
    display_name: string;
    email: string;
  };
  s3_metadata: any;
  download_url: string | null;
}

export interface DownloadResponse {
  download_url: string;
  expires_in: number;
  expires_at: string;
  file_name: string;
}

export interface PreviewResponse {
  preview_url: string;
  expires_in: number;
  file_name: string;
  file_type: string;
  is_previewable: boolean;
}

export interface FileMetadata {
  id: string;
  name: string;
  type: string;
  s3_key: string;
  created_at: string;
  folder_id: string | null;
}

// UI Types
export type ViewMode = 'grid' | 'list';

export interface BreadcrumbItem {
  id: string | null;
  name: string;
  path: string;
}

// Error Types
export interface ApiError {
  message: string;
  status: number;
  details?: any;
}
