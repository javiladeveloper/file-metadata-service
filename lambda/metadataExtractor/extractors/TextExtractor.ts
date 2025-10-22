import { ExtractedMetadata } from '../types';

export class TextExtractor {
  canHandle(contentType: string, extension: string): boolean {
    return contentType === 'text/plain' || extension === 'txt';
  }

  async extract(buffer: Buffer): Promise<ExtractedMetadata> {
    try {
      return {
        numberOfPages: null,
        extractedText: buffer.toString('utf-8').substring(0, 500).trim() || null,
      };
    } catch (error) {
      console.error('Text extraction error:', error);
      return { numberOfPages: null, extractedText: null };
    }
  }
}