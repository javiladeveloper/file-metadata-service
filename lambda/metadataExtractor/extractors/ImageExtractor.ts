import { ExtractedMetadata } from '../types';

export class ImageExtractor {
  canHandle(contentType: string, _extension: string): boolean {
    return contentType.startsWith('image/');
  }

  async extract(_buffer: Buffer, extension: string): Promise<ExtractedMetadata> {
    return {
      numberOfPages: null,
      extractedText: `[Image file: ${extension}]`,
    };
  }
}