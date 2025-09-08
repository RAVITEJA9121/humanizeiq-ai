# routes/folders.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models import Folder, User
from app.utils.dependencies import get_current_user
from app.services.folder_service import FolderService
import uuid

router = APIRouter(prefix="/folders", tags=["Folders"])

@router.post("/")
def create_folder(
    name: str,
    parent_id: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new folder (optionally inside parent_id)"""
    if parent_id:
        parent = db.query(Folder).filter(
            Folder.id == parent_id,
            Folder.user_id == current_user.id
        ).first()
        if not parent:
            raise HTTPException(status_code=404, detail="Parent folder not found")

    folder = Folder(
        id=uuid.uuid4(),
        name=name,
        user_id=current_user.id,
        parent_id=parent_id
    )
    db.add(folder)
    db.commit()
    db.refresh(folder)

    return {"message": "Folder created", "folder_id": str(folder.id)}


@router.get("/{folder_id}/contents")
def get_folder_contents(
    folder_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return FolderService.list_folder_contents(db, current_user, folder_id)


@router.get("/root")
def get_root_contents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return FolderService.list_folder_contents(db, current_user, folder_id=None)