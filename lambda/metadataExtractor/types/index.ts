export interface ExtractedMetadata {
  numberOfPages: number | null;
  extractedText: string | null;
}

export interface FileMetadata {
  fileId: string;
  numberOfPages?: number | null;
  extractedText?: string | null;
  processingStatus?: string;
  processedAt?: string;
}