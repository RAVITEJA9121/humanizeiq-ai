import { useState, useRef } from 'react';
import { Upload, X, File, AlertCircle } from 'lucide-react';
import { useUploadFile } from '@/hooks/useFiles';
import { validateFile } from '@/utils';
import LoadingSpinner from './LoadingSpinner';

interface FileUploadProps {
  folderId?: string;
  onUploadComplete?: () => void;
  className?: string;
}

const FileUpload = ({ folderId, onUploadComplete, className = '' }: FileUploadProps) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [uploadErrors, setUploadErrors] = useState<{ [key: string]: string }>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { mutate: uploadFile, isPending } = useUploadFile();

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    
    Array.from(files).forEach((file) => {
      const validation = validateFile(file);
      if (!validation.valid) {
        setUploadErrors(prev => ({ ...prev, [file.name]: validation.error || 'Invalid file' }));
        return;
      }
      
      setUploadErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[file.name];
        return newErrors;
      });
      
      uploadFile(
        { file, folder_id: folderId },
        {
          onSuccess: () => {
            setUploadProgress(prev => {
              const newProgress = { ...prev };
              delete newProgress[file.name];
              return newProgress;
            });
            onUploadComplete?.();
          },
          onError: (error) => {
            setUploadErrors(prev => ({ ...prev, [file.name]: error.message }));
            setUploadProgress(prev => {
              const newProgress = { ...prev };
              delete newProgress[file.name];
              return newProgress;
            });
          },
        }
      );
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const clearError = (fileName: string) => {
    setUploadErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fileName];
      return newErrors;
    });
  };

  const hasUploads = Object.keys(uploadProgress).length > 0 || Object.keys(uploadErrors).length > 0;

  return (
    <div className={className}>
      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
          isDragOver
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileInputChange}
          className="hidden"
        />
        
        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-600 mb-1">
          Drop files here or click to upload
        </p>
        <p className="text-xs text-gray-500">
          Supports images, videos, documents, and more
        </p>
      </div>

      {/* Upload Progress and Errors */}
      {hasUploads && (
        <div className="mt-4 space-y-2">
          {Object.entries(uploadProgress).map(([fileName, progress]) => (
            <div key={fileName} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <File className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">{fileName}</span>
                </div>
                <span className="text-sm text-blue-600">{progress}%</span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ))}
          
          {Object.entries(uploadErrors).map(([fileName, error]) => (
            <div key={fileName} className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <span className="text-sm font-medium text-red-900">{fileName}</span>
                </div>
                <button
                  onClick={() => clearError(fileName)}
                  className="text-red-400 hover:text-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
