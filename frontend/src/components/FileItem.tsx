import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Eye, MoreVertical } from 'lucide-react';
import { File, Folder } from '@/types';
import { getFileIcon, getFileTypeColor, formatDate, isPreviewable } from '@/utils';
import { useFileDownload, useFilePreview } from '@/hooks/useFiles';
import { cn } from '@/utils';

interface FileItemProps {
  item: File | Folder;
  viewMode: 'grid' | 'list';
  onDownload?: (file: File) => void;
  onPreview?: (file: File) => void;
}

const FileItem = ({ item, viewMode, onDownload, onPreview }: FileItemProps) => {
  const navigate = useNavigate();
  const [showActions, setShowActions] = useState(false);
  
  const isFile = 'item_type' in item;
  const file = isFile ? item : null;
  
  const { data: downloadData } = useFileDownload(file?.id || '');
  const { data: previewData } = useFilePreview(file?.id || '');

  const handleClick = () => {
    if (isFile) {
      // For files, we could open preview or download
      if (previewData?.is_previewable && onPreview) {
        onPreview(file);
      } else if (onDownload) {
        onDownload(file);
      }
    } else {
      // For folders, navigate to folder contents
      navigate(`/files/${item.id}`);
    }
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (file && downloadData) {
      const link = document.createElement('a');
      link.href = downloadData.download_url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handlePreview = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (file && onPreview) {
      onPreview(file);
    }
  };

  if (viewMode === 'list') {
    return (
      <div
        className="flex items-center p-3 hover:bg-gray-50 cursor-pointer transition-colors duration-200 border-b border-gray-100"
        onClick={handleClick}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        <div className="flex items-center flex-1 min-w-0">
          <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center">
            {isFile ? (
              <span className="text-lg">{getFileIcon(file.type)}</span>
            ) : (
              <span className="text-lg">📁</span>
            )}
          </div>
          <div className="ml-3 flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {item.name}
            </p>
            <p className="text-xs text-gray-500">
              {isFile ? file.type : 'Folder'} • {formatDate(item.created_at)}
            </p>
          </div>
        </div>
        
        {isFile && showActions && (
          <div className="flex items-center space-x-2">
            {previewData?.is_previewable && (
              <button
                onClick={handlePreview}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                title="Preview"
              >
                <Eye className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={handleDownload}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="Download"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="file-item group"
      onClick={handleClick}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative w-16 h-16 flex items-center justify-center mb-2">
          {isFile ? (
            <span className="text-4xl">{getFileIcon(file.type)}</span>
          ) : (
            <span className="text-4xl">📁</span>
          )}
          
          {isFile && showActions && (
            <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center space-x-2">
              {previewData?.is_previewable && (
                <button
                  onClick={handlePreview}
                  className="p-1 text-white hover:text-gray-200 transition-colors"
                  title="Preview"
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={handleDownload}
                className="p-1 text-white hover:text-gray-200 transition-colors"
                title="Download"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
        
        <h3 className="text-sm font-medium text-gray-900 truncate w-full">
          {item.name}
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          {isFile ? file.type : 'Folder'}
        </p>
        <p className="text-xs text-gray-400 mt-1">
          {formatDate(item.created_at)}
        </p>
      </div>
    </div>
  );
};

export default FileItem;
