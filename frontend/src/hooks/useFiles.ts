import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '@/services/api';
import {
  FolderContents,
  CreateFolderRequest,
  UploadFileRequest,
  FileDetails,
  DownloadResponse,
  PreviewResponse,
  FileMetadata,
} from '@/types';

// Query keys
export const fileKeys = {
  all: ['files'] as const,
  folderContents: (folderId: string | null) => [...fileKeys.all, 'contents', folderId] as const,
  fileDetails: (fileId: string) => [...fileKeys.all, 'details', fileId] as const,
  fileMetadata: (fileId: string) => [...fileKeys.all, 'metadata', fileId] as const,
  fileDownload: (fileId: string) => [...fileKeys.all, 'download', fileId] as const,
  filePreview: (fileId: string) => [...fileKeys.all, 'preview', fileId] as const,
};

// Get folder contents
export const useFolderContents = (folderId: string | null) => {
  return useQuery<FolderContents>({
    queryKey: fileKeys.folderContents(folderId),
    queryFn: () => {
      if (folderId === null) {
        return apiService.getRootFolder();
      }
      return apiService.getFolderContents(folderId);
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Create folder mutation
export const useCreateFolder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateFolderRequest) => apiService.createFolder(data),
    onSuccess: (_, variables) => {
      // Invalidate the parent folder's contents
      queryClient.invalidateQueries({
        queryKey: fileKeys.folderContents(variables.parent_id || null),
      });
    },
  });
};

// Upload file mutation
export const useUploadFile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UploadFileRequest) => apiService.uploadFile(data),
    onSuccess: (_, variables) => {
      // Invalidate the folder's contents
      queryClient.invalidateQueries({
        queryKey: fileKeys.folderContents(variables.folder_id || null),
      });
    },
  });
};

// Get file details
export const useFileDetails = (fileId: string) => {
  return useQuery<FileDetails>({
    queryKey: fileKeys.fileDetails(fileId),
    queryFn: () => apiService.getFileDetails(fileId),
    enabled: !!fileId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Get file metadata
export const useFileMetadata = (fileId: string) => {
  return useQuery<FileMetadata>({
    queryKey: fileKeys.fileMetadata(fileId),
    queryFn: () => apiService.getFileMetadata(fileId),
    enabled: !!fileId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Get file download URL
export const useFileDownload = (fileId: string) => {
  return useQuery<DownloadResponse>({
    queryKey: fileKeys.fileDownload(fileId),
    queryFn: () => apiService.getFileDownload(fileId),
    enabled: !!fileId,
    staleTime: 30 * 60 * 1000, // 30 minutes (download URLs are typically long-lived)
  });
};

// Get file preview URL
export const useFilePreview = (fileId: string) => {
  return useQuery<PreviewResponse>({
    queryKey: fileKeys.filePreview(fileId),
    queryFn: () => apiService.getFilePreview(fileId),
    enabled: !!fileId,
    staleTime: 15 * 60 * 1000, // 15 minutes
  });
};
