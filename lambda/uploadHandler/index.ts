import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { S3Client } from '@aws-sdk/client-s3';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { S3StorageService } from './services/S3StorageService';
import { DynamoDBRepository } from './services/DynamoDBRepository';
import { FileMetadata } from './types';

const S3_BUCKET = process.env.S3_BUCKET_NAME!;
const DYNAMODB_TABLE = process.env.DYNAMODB_TABLE_NAME!;

const storageService = new S3StorageService(new S3Client({}));
const repository = new DynamoDBRepository(
  DynamoDBDocumentClient.from(new DynamoDBClient({})),
  DYNAMODB_TABLE
);

const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/gif',
  'text/plain',
];

const MAX_SIZE = 10 * 1024 * 1024;

interface ParsedFile {
  filename: string;
  contentType: string;
  content: Buffer;
  size: number;
}

interface FormData {
  file: ParsedFile | null;
  author: string | null;
  expirationDate: string | null;
}

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  console.log('=== Upload Handler Invoked ===');
  console.log('Headers:', JSON.stringify(event.headers, null, 2));
  console.log('isBase64Encoded:', event.isBase64Encoded);
  console.log('Body length:', event.body?.length || 0);

  try {
    const formData = parseMultipart(event);
    console.log('Parsed form data - has file:', !!formData.file);

    if (!formData.file) {
      console.log('No file found in form data');
      return response(400, { message: 'No file provided' });
    }

    const { file } = formData;

    if (file.size > MAX_SIZE) {
      return response(400, { message: `File exceeds ${MAX_SIZE / 1024 / 1024}MB limit` });
    }

    if (!ALLOWED_TYPES.includes(file.contentType)) {
      return response(400, { message: 'File type not allowed' });
    }

    const fileId = uuidv4();
    const extension = file.filename.split('.').pop() || '';
    const s3Key = `uploads/${fileId}.${extension}`;

    await storageService.uploadFile({
      bucket: S3_BUCKET,
      key: s3Key,
      body: file.content,
      contentType: file.contentType,
      metadata: {
        originalFilename: file.filename,
        uploadedBy: formData.author || 'anonymous',
      },
    });

    const metadata: FileMetadata = {
      fileId,
      fileName: file.filename,
      fileSize: file.size,
      fileType: file.contentType,
      uploadedAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      processingStatus: 'pending',
      s3Location: { bucket: S3_BUCKET, key: s3Key },
      ...(formData.author && { author: formData.author }),
      ...(formData.expirationDate && { expirationDate: formData.expirationDate }),
    };

    await repository.save(metadata);

    return response(200, {
      message: 'File uploaded successfully',
      fileId,
      fileName: file.filename,
      fileSize: file.size,
      fileType: file.contentType,
      uploadedAt: metadata.uploadedAt,
      processingStatus: 'pending',
    });
  } catch (error) {
    console.error('Upload error:', error);
    return response(500, {
      message: 'Upload failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

function parseMultipart(event: APIGatewayProxyEvent): FormData {
  const result: FormData = { file: null, author: null, expirationDate: null };

  console.log('Parsing multipart - has body:', !!event.body);
  console.log('Content-Type header:', event.headers['content-type'] || event.headers['Content-Type']);

  const contentType = event.headers['content-type'] || event.headers['Content-Type'] || '';

  if (!event.body || !contentType.includes('multipart/form-data')) {
    console.log('Missing body or not multipart/form-data');
    return result;
  }

  const body = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64')
    : Buffer.from(event.body);

  console.log('Body buffer size:', body.length);

  const boundaryMatch = contentType.match(/boundary=(.+)/);
  if (!boundaryMatch) {
    console.log('No boundary found in content-type');
    return result;
  }
  console.log('Boundary:', boundaryMatch[1]);

  const boundary = Buffer.from(`--${boundaryMatch[1]}`);
  const parts = splitBuffer(body, boundary);
  console.log('Number of parts found:', parts.length);

  for (const part of parts) {
    const headerEnd = part.indexOf('\r\n\r\n');
    if (headerEnd === -1) {
      console.log('Part skipped - no header end found');
      continue;
    }

    const headers = part.slice(0, headerEnd).toString();
    const data = part.slice(headerEnd + 4);

    console.log('Part headers:', headers);

    const nameMatch = headers.match(/name="([^"]+)"/);
    if (!nameMatch) {
      console.log('Part skipped - no name found');
      continue;
    }

    const name = nameMatch[1];
    console.log('Processing part with name:', name);

    if (name === 'file') {
      const filenameMatch = headers.match(/filename="([^"]+)"/);
      const contentTypeMatch = headers.match(/Content-Type: (.+)/);

      console.log('File field found - filename:', filenameMatch?.[1] || 'none');

      if (filenameMatch) {
        result.file = {
          filename: filenameMatch[1],
          contentType: contentTypeMatch?.[1].trim() || 'application/octet-stream',
          content: data.slice(0, -2),
          size: data.length - 2,
        };
        console.log('File parsed - size:', result.file.size, 'type:', result.file.contentType);
      }
    } else if (name === 'author') {
      result.author = data.slice(0, -2).toString().trim();
      console.log('Author parsed:', result.author);
    } else if (name === 'expirationDate') {
      result.expirationDate = data.slice(0, -2).toString().trim();
      console.log('ExpirationDate parsed:', result.expirationDate);
    }
  }

  return result;
}

function splitBuffer(buffer: Buffer, delimiter: Buffer): Buffer[] {
  const parts: Buffer[] = [];
  let start = 0;

  while (start < buffer.length) {
    const index = buffer.indexOf(delimiter, start);
    if (index === -1) break;

    if (index > start) {
      parts.push(buffer.slice(start, index));
    }

    start = index + delimiter.length;
  }

  return parts;
}

function response(statusCode: number, body: any): APIGatewayProxyResult {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify(body),
  };
}