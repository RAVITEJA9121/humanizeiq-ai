# routes/files.py
from fastapi import APIRouter, Depends, UploadFile, HTTPException, Query
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models import File, Folder, User
from app.config.settings import settings
from app.utils import get_current_user
import uuid
from app.services.s3_file_services import FileService

router = APIRouter(prefix="/files", tags=["Files"])

@router.post("/")
async def upload_file_api(
    file: UploadFile,
    folder_id: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Upload file to S3, store metadata in DB (optionally inside folder_id)"""
    db_file = FileService.upload_file_service(db, current_user, file, folder_id)
    return {"message": "File uploaded", "file_id": str(db_file.id)}


@router.get("/{file_id}")
async def get_file_details(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get detailed information about a specific file.
    
    - **file_id**: UUID of the file to retrieve
    
    Returns file metadata, folder information, and S3 details.
    """
    file_service = FileService()
    return file_service.get_file_details(db, current_user, file_id)


@router.get("/{file_id}/download")
async def get_file_download_url(
    file_id: str,
    expires_in: int = Query(3600, ge=300, le=86400, description="URL expiration in seconds (5min to 24h)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generate a presigned URL for downloading a file.
    
    - **file_id**: UUID of the file to download
    - **expires_in**: URL expiration time in seconds (default: 1 hour)
    
    Returns a presigned S3 URL that expires after the specified time.
    """
    file_service = FileService()
    return file_service.get_file_download_url(db, current_user, file_id, expires_in)


@router.get("/{file_id}/preview")
async def get_file_preview_url(
    file_id: str,
    expires_in: int = Query(1800, ge=300, le=7200, description="URL expiration in seconds (5min to 2h)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generate a presigned URL for previewing a file in the browser.
    
    - **file_id**: UUID of the file to preview
    - **expires_in**: URL expiration time in seconds (default: 30 minutes)
    
    Returns a presigned S3 URL for inline viewing and indicates if the file is previewable.
    """
    file_service = FileService()
    return file_service.get_file_preview_url(db, current_user, file_id, expires_in)


@router.get("/{file_id}/metadata")
async def get_file_metadata(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get just the basic file metadata without S3 details (faster endpoint).
    
    - **file_id**: UUID of the file
    
    Returns basic file information from the database only.
    """
    file = db.query(File).filter(
        File.id == file_id,
        File.user_id == current_user.id
    ).first()
    
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    
    return {
        "id": str(file.id),
        "name": file.file_name,
        "type": file.file_type,
        "s3_key": file.s3_key,
        "created_at": file.created_at,
        "folder_id": str(file.folder_id) if file.folder_id else None
    }