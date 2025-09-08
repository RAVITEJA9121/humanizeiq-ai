from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
from app.db.database import Base

class Folder(Base):
    __tablename__ = "folders"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, unique=True, index=True)
    name = Column(String, nullable=False)

    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    parent_id = Column(UUID(as_uuid=True), ForeignKey("folders.id"), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # 🔹 Relationships
    user = relationship("User", back_populates="folders")
    children = relationship("Folder", backref="parent", remote_side="Folder.id")
    files = relationship("File", back_populates="folder", cascade="all, delete")
