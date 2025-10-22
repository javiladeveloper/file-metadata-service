import { ExtractedMetadata } from '../types';

const pdfParse = require('pdf-parse/lib/pdf-parse.js');

export class PDFExtractor {
  canHandle(contentType: string, extension: string): boolean {
    return contentType === 'application/pdf' || extension === 'pdf';
  }

  async extract(buffer: Buffer): Promise<ExtractedMetadata> {
    try {
      const pdfData = await pdfParse(buffer);
      return {
        numberOfPages: pdfData.numpages || null,
        extractedText: pdfData.text ? pdfData.text.substring(0, 500).trim() : null,
      };
    } catch (error) {
      console.error('PDF extraction error:', error);
      return { numberOfPages: null, extractedText: null };
    }
  }
}