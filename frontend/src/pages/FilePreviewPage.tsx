import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, ExternalLink } from 'lucide-react';
import { useFileDetails, useFilePreview, useFileDownload } from '@/hooks/useFiles';
import { isImageFile, isVideoFile, isAudioFile } from '@/utils';
import LoadingSpinner from '@/components/LoadingSpinner';

const FilePreviewPage = () => {
  const { fileId } = useParams<{ fileId: string }>();
  const navigate = useNavigate();
  
  const { data: fileDetails, isLoading: detailsLoading } = useFileDetails(fileId || '');
  const { data: previewData, isLoading: previewLoading } = useFilePreview(fileId || '');
  const { data: downloadData } = useFileDownload(fileId || '');

  const handleDownload = () => {
    if (downloadData) {
      const link = document.createElement('a');
      link.href = downloadData.download_url;
      link.download = fileDetails?.name || 'download';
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

  const goBack = () => {
    navigate(-1);
  };

  if (detailsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!fileDetails) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-600 mb-2">File not found</p>
          <button onClick={goBack} className="btn-primary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={goBack}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{fileDetails.name}</h1>
            <p className="text-sm text-gray-500">
              {fileDetails.type} • {fileDetails.folder?.name || 'Root'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {downloadData && (
            <button
              onClick={handleDownload}
              className="btn-outline flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
          )}
          {previewData?.preview_url && (
            <button
              onClick={handleOpenInNewTab}
              className="btn-outline flex items-center space-x-2"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Open in New Tab</span>
            </button>
          )}
        </div>
      </div>

      {/* Preview Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6">
          {previewLoading ? (
            <div className="flex items-center justify-center h-96">
              <LoadingSpinner size="lg" />
            </div>
          ) : !previewData?.is_previewable ? (
            <div className="flex flex-col items-center justify-center h-96 text-gray-500">
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📄</span>
              </div>
              <p className="text-lg font-medium mb-2">Preview not available</p>
              <p className="text-sm text-center">
                This file type cannot be previewed. You can download it to view the contents.
              </p>
            </div>
          ) : (
            <div className="relative h-96 sm:h-[600px]">
              {isImageFile(fileDetails.type) && (
                <img
                  src={previewData.preview_url}
                  alt={fileDetails.name}
                  className="max-w-full max-h-full object-contain mx-auto"
                />
              )}
              
              {isVideoFile(fileDetails.type) && (
                <video
                  src={previewData.preview_url}
                  controls
                  className="w-full h-full"
                >
                  Your browser does not support the video tag.
                </video>
              )}
              
              {isAudioFile(fileDetails.type) && (
                <div className="flex flex-col items-center justify-center h-full">
                  <audio
                    src={previewData.preview_url}
                    controls
                    className="w-full max-w-md"
                  >
                    Your browser does not support the audio tag.
                  </audio>
                </div>
              )}
              
              {!isImageFile(fileDetails.type) && !isVideoFile(fileDetails.type) && !isAudioFile(fileDetails.type) && (
                <iframe
                  src={previewData.preview_url}
                  className="w-full h-full border-0"
                  title={fileDetails.name}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* File Details */}
      <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">File Details</h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Name</dt>
              <dd className="text-sm text-gray-900">{fileDetails.name}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Type</dt>
              <dd className="text-sm text-gray-900">{fileDetails.type}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Created</dt>
              <dd className="text-sm text-gray-900">
                {new Date(fileDetails.created_at).toLocaleDateString()}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Owner</dt>
              <dd className="text-sm text-gray-900">{fileDetails.owner.display_name}</dd>
            </div>
            {fileDetails.folder && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Folder</dt>
                <dd className="text-sm text-gray-900">{fileDetails.folder.name}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
};

export default FilePreviewPage;
