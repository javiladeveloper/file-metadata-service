export interface FileMetadata {
  fileId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadedAt: string;
  lastUpdated: string;
  author?: string;
  expirationDate?: string;
  processingStatus: ProcessingStatus;
  s3Location: S3Location;
}

export interface S3Location {
  bucket: string;
  key: string;
}

export type ProcessingStatus = 'pending' | 'completed' | 'failed';