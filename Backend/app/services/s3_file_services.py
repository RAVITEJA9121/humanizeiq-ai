import uuid
from sqlalchemy.orm import Session
from fastapi import UploadFile, HTTPException, status
from typing import Dict, Any, Optional, List
from app.models import File, Folder, User
from app.utils import S3Storage
from app.config.settings import settings
from sqlalchemy.orm import Session, joinedload
from botocore.exceptions import ClientError
import boto3
import os

class FileService:
    def __init__(self):
        # Initialize S3 client (you can move this to a config/dependency)
        self.s3_client = boto3.client(
            's3',
            aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID'),
            aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY'),
            region_name=os.getenv('AWS_REGION', 'us-east-1')
        )
        self.bucket_name = os.getenv('S3_BUCKET')
    @staticmethod
    def upload_file_service(
        db: Session,
        current_user: User,
        file: UploadFile,
        folder_id: str | None = None
    ) -> File:
        """
        Upload a file to S3 and store metadata in the database.
        """

        if folder_id:
            folder = db.query(Folder).filter(
                Folder.id == folder_id,
                Folder.user_id == current_user.id
            ).first()
            if not folder:
                raise HTTPException(status_code=404, detail="Folder not found")

        key_parts = [str(current_user.id)]
        if folder_id:
            key_parts.append(str(folder_id))
        key_parts.append(f"{uuid.uuid4()}-{file.filename}")
        s3_key = "/".join(key_parts)

        try:
            s3_storage = S3Storage()
            s3_storage.upload_file(file.file, s3_key)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"S3 upload failed: {str(e)}")

        db_file = File(
            id=uuid.uuid4(),
            user_id=current_user.id,
            folder_id=folder_id,
            file_name=file.filename,
            file_type=file.content_type,
            s3_key=s3_key
        )
        db.add(db_file)
        db.commit()
        db.refresh(db_file)

        return db_file


    def get_file_details(
        self,
        db: Session,
        current_user: User,
        file_id: str
    ) -> Dict[str, Any]:
        """
        Get detailed information about a specific file.
        
        Args:
            db: Database session
            current_user: Current authenticated user
            file_id: UUID of the file
            
        Returns:
            Dictionary containing file details and metadata
        """
        # Get file with folder information
        file = db.query(File).options(
            joinedload(File.folder),
            joinedload(File.user)
        ).filter(
            File.id == file_id,
            File.user_id == current_user.id
        ).first()
        
        if not file:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="File not found"
            )
        
        # Get file metadata from S3
        s3_metadata = self._get_s3_file_metadata(file.s3_key)
        
        # Build folder path (breadcrumb)
        folder_path = []
        if file.folder:
            folder_path = self._get_folder_breadcrumb(db, file.folder)
        
        return {
            "id": str(file.id),
            "name": file.file_name,
            "type": file.file_type,
            "s3_key": file.s3_key,
            "created_at": file.created_at,
            "folder": {
                "id": str(file.folder.id),
                "name": file.folder.name
            } if file.folder else None,
            "owner": {
                "id": str(file.user.id),
                "email": file.user.email,
                "display_name": file.user.display_name
            },
            "s3_metadata": s3_metadata,
            "download_url": None  # Will be generated separately for security
        }

    def get_file_download_url(
        self,
        db: Session,
        current_user: User,
        file_id: str,
        expires_in: int = 3600
    ) -> Dict[str, str]:
        """
        Generate a presigned URL for file download.
        
        Args:
            db: Database session
            current_user: Current authenticated user
            file_id: UUID of the file
            expires_in: URL expiration time in seconds (default: 1 hour)
            
        Returns:
            Dictionary containing the download URL and expiration info
        """
        file = db.query(File).filter(
            File.id == file_id,
            File.user_id == current_user.id
        ).first()
        
        if not file:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="File not found"
            )
        
        try:
            # Generate presigned URL
            download_url = self.s3_client.generate_presigned_url(
                'get_object',
                Params={
                    'Bucket': self.bucket_name,
                    'Key': file.s3_key,
                    'ResponseContentDisposition': f'attachment; filename="{file.file_name}"'
                },
                ExpiresIn=expires_in
            )
            
            return {
                "download_url": download_url,
                "expires_in": expires_in,
                "expires_at": f"{expires_in} seconds from now",
                "file_name": file.file_name
            }
            
        except ClientError as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error generating download URL: {str(e)}"
            )

    def get_file_preview_url(
        self,
        db: Session,
        current_user: User,
        file_id: str,
        expires_in: int = 1800
    ) -> Dict[str, str]:
        """
        Generate a presigned URL for file preview (inline viewing).
        
        Args:
            db: Database session
            current_user: Current authenticated user
            file_id: UUID of the file
            expires_in: URL expiration time in seconds (default: 30 minutes)
            
        Returns:
            Dictionary containing the preview URL and file info
        """
        file = db.query(File).filter(
            File.id == file_id,
            File.user_id == current_user.id
        ).first()
        
        if not file:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="File not found"
            )
        
        try:
            # Generate presigned URL for inline viewing
            preview_url = self.s3_client.generate_presigned_url(
                'get_object',
                Params={
                    'Bucket': self.bucket_name,
                    'Key': file.s3_key,
                    'ResponseContentType': file.file_type
                },
                ExpiresIn=expires_in
            )
            
            return {
                "preview_url": preview_url,
                "expires_in": expires_in,
                "file_name": file.file_name,
                "file_type": file.file_type,
                "is_previewable": self._is_file_previewable(file.file_type)
            }
            
        except ClientError as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error generating preview URL: {str(e)}"
            )

    def _get_s3_file_metadata(self, s3_key: str) -> Optional[Dict[str, Any]]:
        """Get file metadata from S3."""
        try:
            response = self.s3_client.head_object(Bucket=self.bucket_name, Key=s3_key)
            return {
                "size": response.get('ContentLength', 0),
                "last_modified": response.get('LastModified'),
                "content_type": response.get('ContentType'),
                "etag": response.get('ETag', '').strip('"'),
                "metadata": response.get('Metadata', {})
            }
        except ClientError:
            return None

    def _get_folder_breadcrumb(self, db: Session, folder: Folder) -> List[Dict[str, str]]:
        """Build folder breadcrumb path."""
        breadcrumb = []
        current_folder = folder
        
        while current_folder:
            breadcrumb.insert(0, {
                "id": str(current_folder.id),
                "name": current_folder.name
            })
            
            if current_folder.parent_id:
                current_folder = db.query(Folder).filter(
                    Folder.id == current_folder.parent_id
                ).first()
            else:
                break
                
        return breadcrumb

    def _is_file_previewable(self, file_type: str) -> bool:
        """Check if file type can be previewed in browser."""
        previewable_types = {
            'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
            'application/pdf',
            'text/plain', 'text/csv', 'text/html', 'text/css', 'text/javascript',
            'application/json', 'application/xml',
            'video/mp4', 'video/webm', 'video/ogg',
            'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/mpeg'
        }
        return file_type.lower() in previewable_types