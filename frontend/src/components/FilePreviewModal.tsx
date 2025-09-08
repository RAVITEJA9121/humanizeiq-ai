import { useState, useEffect } from 'react';
import { X, Download, ExternalLink, AlertCircle } from 'lucide-react';
import { File } from '@/types';
import { useFilePreview, useFileDownload } from '@/hooks/useFiles';
import { isImageFile, isVideoFile, isAudioFile } from '@/utils';
import LoadingSpinner from './LoadingSpinner';

interface FilePreviewModalProps {
  file: File | null;
  isOpen: boolean;
  onClose: () => void;
}

const FilePreviewModal = ({ file, isOpen, onClose }: FilePreviewModalProps) => {
  const [previewError, setPreviewError] = useState(false);
  
  const { data: previewData, isLoading: previewLoading, error: previewApiError } = useFilePreview(
    file?.id || ''
  );
  const { data: downloadData } = useFileDownload(file?.id || '');

  useEffect(() => {
    if (isOpen) {
      setPreviewError(false);
    }
  }, [isOpen]);

  const handleDownload = () => {
    if (downloadData) {
      const link = document.createElement('a');
      link.href = downloadData.download_url;
      link.download = file?.name || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleOpenInNewTab = () => {
    if (previewData?.preview_url) {
      window.open(previewData.preview_url, '_blank');
    }
  };

  const renderPreview = () => {
    if (!file || !previewData) return null;

    if (previewError || !previewData.is_previewable) {
      return (
        <div className="flex flex-col items-center justify-center h-96 text-gray-500">
          <AlertCircle className="w-12 h-12 mb-4" />
          <p className="text-lg font-medium mb-2">Preview not available</p>
          <p className="text-sm text-center">
            This file type cannot be previewed. You can download it to view the contents.
          </p>
        </div>
      );
    }

    if (isImageFile(file.type)) {
      return (
        <img
          src={previewData.preview_url}
          alt={file.name}
          className="max-w-full max-h-full object-contain"
          onError={() => setPreviewError(true)}
        />
      );
    }

    if (isVideoFile(file.type)) {
      return (
        <video
          src={previewData.preview_url}
          controls
          className="max-w-full max-h-full"
          onError={() => setPreviewError(true)}
        >
          Your browser does not support the video tag.
        </video>
      );
    }

    if (isAudioFile(file.type)) {
      return (
        <div className="flex flex-col items-center justify-center h-96">
          <audio
            src={previewData.preview_url}
            controls
            className="w-full max-w-md"
            onError={() => setPreviewError(true)}
          >
            Your browser does not support the audio tag.
          </audio>
        </div>
      );
    }

    // For PDFs and other documents, use an iframe
    return (
      <iframe
        src={previewData.preview_url}
        className="w-full h-full border-0"
        title={file.name}
        onError={() => setPreviewError(true)}
      />
    );
  };

  if (!isOpen || !file) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-black opacity-75" onClick={onClose}></div>
        </div>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          {/* Header */}
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <h3 className="text-lg font-medium text-gray-900 truncate">
                  {file.name}
                </h3>
                <span className="text-sm text-gray-500">
                  {file.type}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                {downloadData && (
                  <button
                    onClick={handleDownload}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Download"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                )}
                {previewData?.preview_url && (
                  <button
                    onClick={handleOpenInNewTab}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Open in new tab"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="bg-white px-4 py-5 sm:p-6">
            <div className="relative h-96 sm:h-[500px]">
              {previewLoading ? (
                <div className="flex items-center justify-center h-full">
                  <LoadingSpinner size="lg" />
                </div>
              ) : previewApiError || previewError ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <AlertCircle className="w-12 h-12 mb-4" />
                  <p className="text-lg font-medium mb-2">Failed to load preview</p>
                  <p className="text-sm text-center">
                    There was an error loading the preview. Please try downloading the file.
                  </p>
                </div>
              ) : (
                renderPreview()
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              onClick={onClose}
              className="btn-primary sm:ml-3 sm:w-auto w-full"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilePreviewModal;
