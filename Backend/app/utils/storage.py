import boto3
from botocore.client import Config
from app.config.settings import settings


class S3Storage:
    """
    A wrapper around boto3 S3 client for file operations.
    Works with AWS S3 and MinIO.
    """

    def __init__(self):
        self.s3 = boto3.client(
            "s3",
            endpoint_url=settings.S3_ENDPOINT,   # e.g., http://localhost:9000 for MinIO
            aws_access_key_id=settings.S3_ACCESS_KEY,
            aws_secret_access_key=settings.S3_SECRET_KEY,
            config=Config(signature_version="s3v4")
        )
        self.bucket = settings.S3_BUCKET

    def upload_file(self, file_obj, key: str) -> str:
        """
        Upload a file object to S3 and return its public URL.
        :param file_obj: File-like object (UploadFile.file in FastAPI)
        :param key: S3 object key (path inside bucket)
        """
        self.s3.upload_fileobj(file_obj, self.bucket, key)
        return f"{settings.S3_ENDPOINT}/{self.bucket}/{key}"

    def delete_file(self, key: str):
        """
        Delete a file from S3 by key.
        """
        self.s3.delete_object(Bucket=self.bucket, Key=key)

    def generate_presigned_url(self, key: str, expires_in: int = 3600) -> str:
        """
        Generate a temporary signed URL to access a private file.
        """
        return self.s3.generate_presigned_url(
            "get_object",
            Params={"Bucket": self.bucket, "Key": key},
            ExpiresIn=expires_in,
        )
