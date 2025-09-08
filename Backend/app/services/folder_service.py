# services/folder_service.py
from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models import Folder, File, User
from typing import Optional, Dict, List, Any


class FolderService:
    @staticmethod
    def list_folder_contents(
        db: Session,
        current_user: User,
        folder_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        List subfolders + files inside the given folder.
        If folder_id is None → list root-level items.
        
        Args:
            db: Database session
            current_user: Current authenticated user
            folder_id: UUID of the folder to list contents (None for root)
            
        Returns:
            Dictionary containing folders and files lists with metadata
        """
        
        if folder_id:
            # Get the specific folder and verify ownership
            folder = db.query(Folder).filter(
                Folder.id == folder_id,
                Folder.user_id == current_user.id
            ).first()
            
            if not folder:
                raise HTTPException(status_code=404, detail="Folder not found")

            # Get subfolders within this folder
            subfolders = db.query(Folder).filter(
                Folder.parent_id == folder_id,
                Folder.user_id == current_user.id
            ).all()
            
            # Get files within this folder
            files = db.query(File).filter(
                File.folder_id == folder_id,
                File.user_id == current_user.id
            ).all()
            
            folder_info = {
                "id": str(folder.id),
                "name": folder.name,
                "parent_id": str(folder.parent_id) if folder.parent_id else None,
                "created_at": folder.created_at
            }
            
        else:
            # Root-level folders & files
            subfolders = db.query(Folder).filter(
                Folder.user_id == current_user.id,
                Folder.parent_id.is_(None)
            ).all()
            
            files = db.query(File).filter(
                File.user_id == current_user.id,
                File.folder_id.is_(None)
            ).all()
            
            folder_info = None

        # Format the response
        result = {
            "current_folder": folder_info,
            "folders": [
                {
                    "id": str(f.id),
                    "name": f.name,
                    "created_at": f.created_at,
                    "parent_id": str(f.parent_id) if f.parent_id else None,
                    "type": "folder"
                }
                for f in subfolders
            ],
            "files": [
                {
                    "id": str(f.id),
                    "name": f.file_name,
                    "type": f.file_type,
                    "s3_key": f.s3_key,
                    "folder_id": str(f.folder_id) if f.folder_id else None,
                    "created_at": f.created_at,
                    "item_type": "file"
                }
                for f in files
            ],
            "total_folders": len(subfolders),
            "total_files": len(files),
            "total_items": len(subfolders) + len(files)
        }

        return result

    @staticmethod
    def get_folder_breadcrumb(
        db: Session,
        current_user: User,
        folder_id: str
    ) -> List[Dict[str, Any]]:
        """
        Get the breadcrumb path for a folder (useful for navigation).
        
        Args:
            db: Database session
            current_user: Current authenticated user
            folder_id: UUID of the folder
            
        Returns:
            List of folder dictionaries representing the path from root to current folder
        """
        breadcrumb = []
        current_folder_id = folder_id
        
        while current_folder_id:
            folder = db.query(Folder).filter(
                Folder.id == current_folder_id,
                Folder.user_id == current_user.id
            ).first()
            
            if not folder:
                break
                
            breadcrumb.insert(0, {
                "id": str(folder.id),
                "name": folder.name,
                "created_at": folder.created_at
            })
            
            current_folder_id = folder.parent_id
            
        return breadcrumb

    @staticmethod
    def get_folder_tree(
        db: Session,
        current_user: User,
        folder_id: Optional[str] = None,
        max_depth: int = 3
    ) -> Dict[str, Any]:
        """
        Get a hierarchical tree view of folders and files.
        
        Args:
            db: Database session
            current_user: Current authenticated user
            folder_id: Starting folder ID (None for root)
            max_depth: Maximum depth to traverse
            
        Returns:
            Nested dictionary representing the folder structure
        """
        def build_tree(parent_id: Optional[str], current_depth: int = 0) -> List[Dict[str, Any]]:
            if current_depth >= max_depth:
                return []
                
            # Get folders at this level
            folders = db.query(Folder).filter(
                Folder.parent_id == parent_id if parent_id else Folder.parent_id.is_(None),
                Folder.user_id == current_user.id
            ).all()
            
            # Get files at this level
            files = db.query(File).filter(
                File.folder_id == parent_id if parent_id else File.folder_id.is_(None),
                File.user_id == current_user.id
            ).all()
            
            tree = []
            
            # Add folders with their children
            for folder in folders:
                folder_node = {
                    "id": str(folder.id),
                    "name": folder.name,
                    "type": "folder",
                    "created_at": folder.created_at,
                    "children": build_tree(str(folder.id), current_depth + 1)
                }
                tree.append(folder_node)
            
            # Add files
            for file in files:
                file_node = {
                    "id": str(file.id),
                    "name": file.file_name,
                    "type": "file",
                    "file_type": file.file_type,
                    "s3_key": file.s3_key,
                    "created_at": file.created_at,
                    "children": []  # Files don't have children
                }
                tree.append(file_node)
                
            return tree

        return {
            "tree": build_tree(folder_id),
            "max_depth": max_depth
        }

    @staticmethod
    def search_folder_contents(
        db: Session,
        current_user: User,
        query: str,
        folder_id: Optional[str] = None,
        search_subfolders: bool = True
    ) -> Dict[str, Any]:
        """
        Search for files and folders by name within a specific folder or globally.
        
        Args:
            db: Database session
            current_user: Current authenticated user
            query: Search query string
            folder_id: Folder to search within (None for global search)
            search_subfolders: Whether to search in subfolders recursively
            
        Returns:
            Dictionary containing matching folders and files
        """
        query_pattern = f"%{query.lower()}%"
        
        # Base filters
        folder_filters = [Folder.user_id == current_user.id]
        file_filters = [File.user_id == current_user.id]
        
        if folder_id and not search_subfolders:
            # Search only in the specific folder
            folder_filters.append(Folder.parent_id == folder_id)
            file_filters.append(File.folder_id == folder_id)
        elif folder_id and search_subfolders:
            # This would require a recursive CTE for PostgreSQL
            # For now, we'll do a simpler approach
            pass
        
        # Search folders
        matching_folders = db.query(Folder).filter(
            *folder_filters,
            Folder.name.ilike(query_pattern)
        ).all()
        
        # Search files
        matching_files = db.query(File).filter(
            *file_filters,
            File.file_name.ilike(query_pattern)
        ).all()
        
        return {
            "query": query,
            "folder_id": folder_id,
            "search_subfolders": search_subfolders,
            "folders": [
                {
                    "id": str(f.id),
                    "name": f.name,
                    "parent_id": str(f.parent_id) if f.parent_id else None,
                    "created_at": f.created_at,
                    "type": "folder"
                }
                for f in matching_folders
            ],
            "files": [
                {
                    "id": str(f.id),
                    "name": f.file_name,
                    "type": f.file_type,
                    "folder_id": str(f.folder_id) if f.folder_id else None,
                    "created_at": f.created_at,
                    "item_type": "file"
                }
                for f in matching_files
            ],
            "total_results": len(matching_folders) + len(matching_files)
        }