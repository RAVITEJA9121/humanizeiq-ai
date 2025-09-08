import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { File, Folder } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// File type utilities
export const getFileIcon = (fileType: string): string => {
  const type = fileType.toLowerCase();
  
  if (type.includes('image')) return '🖼️';
  if (type.includes('video')) return '🎥';
  if (type.includes('audio')) return '🎵';
  if (type.includes('pdf')) return '📄';
  if (type.includes('word') || type.includes('document')) return '📝';
  if (type.includes('excel') || type.includes('spreadsheet')) return '📊';
  if (type.includes('powerpoint') || type.includes('presentation')) return '📽️';
  if (type.includes('zip') || type.includes('archive')) return '📦';
  if (type.includes('text') || type.includes('markdown')) return '📄';
  if (type.includes('code') || type.includes('javascript') || type.includes('typescript')) return '💻';
  
  return '📄';
};

export const getFileTypeColor = (fileType: string): string => {
  const type = fileType.toLowerCase();
  
  if (type.includes('image')) return 'text-green-600';
  if (type.includes('video')) return 'text-purple-600';
  if (type.includes('audio')) return 'text-blue-600';
  if (type.includes('pdf')) return 'text-red-600';
  if (type.includes('word') || type.includes('document')) return 'text-blue-600';
  if (type.includes('excel') || type.includes('spreadsheet')) return 'text-green-600';
  if (type.includes('powerpoint') || type.includes('presentation')) return 'text-orange-600';
  if (type.includes('zip') || type.includes('archive')) return 'text-gray-600';
  if (type.includes('text') || type.includes('markdown')) return 'text-gray-600';
  if (type.includes('code') || type.includes('javascript') || type.includes('typescript')) return 'text-yellow-600';
  
  return 'text-gray-600';
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  
  if (diffInDays === 0) {
    return 'Today';
  } else if (diffInDays === 1) {
    return 'Yesterday';
  } else if (diffInDays < 7) {
    return `${diffInDays} days ago`;
  } else {
    return date.toLocaleDateString();
  }
};

export const isImageFile = (fileType: string): boolean => {
  return fileType.toLowerCase().includes('image');
};

export const isVideoFile = (fileType: string): boolean => {
  return fileType.toLowerCase().includes('video');
};

export const isAudioFile = (fileType: string): boolean => {
  return fileType.toLowerCase().includes('audio');
};

export const isPreviewable = (fileType: string): boolean => {
  const type = fileType.toLowerCase();
  return (
    type.includes('image') ||
    type.includes('video') ||
    type.includes('audio') ||
    type.includes('pdf') ||
    type.includes('text') ||
    type.includes('markdown')
  );
};

// Search utilities
export const searchFilesAndFolders = (
  files: File[],
  folders: Folder[],
  query: string
): { files: File[]; folders: Folder[] } => {
  if (!query.trim()) {
    return { files, folders };
  }
  
  const searchTerm = query.toLowerCase();
  
  const filteredFiles = files.filter(
    (file) =>
      file.name.toLowerCase().includes(searchTerm) ||
      file.type.toLowerCase().includes(searchTerm)
  );
  
  const filteredFolders = folders.filter((folder) =>
    folder.name.toLowerCase().includes(searchTerm)
  );
  
  return { files: filteredFiles, folders: filteredFolders };
};

// Breadcrumb utilities
export const buildBreadcrumbs = (
  currentFolder: Folder | null,
  allFolders: Folder[]
): Array<{ id: string | null; name: string; path: string }> => {
  const breadcrumbs = [{ id: null, name: 'Home', path: '/files' }];
  
  if (!currentFolder) {
    return breadcrumbs;
  }
  
  const buildPath = (folder: Folder): string[] => {
    const path = [folder.name];
    if (folder.parent_id) {
      const parent = allFolders.find((f) => f.id === folder.parent_id);
      if (parent) {
        return [...buildPath(parent), ...path];
      }
    }
    return path;
  };
  
  const path = buildPath(currentFolder);
  let currentPath = '/files';
  
  for (let i = 0; i < path.length; i++) {
    const folder = allFolders.find((f) => f.name === path[i]);
    if (folder) {
      currentPath += `/${folder.id}`;
      breadcrumbs.push({
        id: folder.id,
        name: folder.name,
        path: currentPath,
      });
    }
  }
  
  return breadcrumbs;
};

// File upload utilities
export const validateFile = (file: File): { valid: boolean; error?: string } => {
  const maxSize = 100 * 1024 * 1024; // 100MB
  const allowedTypes = [
    'image/',
    'video/',
    'audio/',
    'application/pdf',
    'text/',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/zip',
    'application/x-zip-compressed',
  ];
  
  if (file.size > maxSize) {
    return { valid: false, error: 'File size must be less than 100MB' };
  }
  
  const isAllowed = allowedTypes.some((type) => file.type.startsWith(type));
  if (!isAllowed) {
    return { valid: false, error: 'File type not supported' };
  }
  
  return { valid: true };
};
