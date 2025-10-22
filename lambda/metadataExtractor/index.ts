import { S3Event, S3EventRecord } from 'aws-lambda';
import { S3Client } from '@aws-sdk/client-s3';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { S3StorageService } from './services/S3StorageService';
import { DynamoDBRepository } from './services/DynamoDBRepository';
import { PDFExtractor } from './extractors/PDFExtractor';
import { TextExtractor } from './extractors/TextExtractor';
import { ImageExtractor } from './extractors/ImageExtractor';

const DYNAMODB_TABLE = process.env.DYNAMODB_TABLE_NAME!;

const storageService = new S3StorageService(new S3Client({}));
const repository = new DynamoDBRepository(
  DynamoDBDocumentClient.from(new DynamoDBClient({})),
  DYNAMODB_TABLE
);

const extractors = [
  new PDFExtractor(),
  new TextExtractor(),
  new ImageExtractor(),
];

const CONTENT_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  txt: 'text/plain',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export const handler = async (event: S3Event): Promise<any> => {
  console.log('=== Metadata Extractor Lambda Invoked ===');
  console.log('Event:', JSON.stringify(event, null, 2));
  console.log('Number of records:', event.Records?.length || 0);

  try {
    const results = await Promise.all(
      event.Records.map(async (record: S3EventRecord) => {
        try {
          console.log(`Processing record - Bucket: ${record.s3.bucket.name}, Key: ${record.s3.object.key}`);
          return await processRecord(record);
        } catch (error) {
          console.error('Processing error:', error);
          return {
            success: false,
            key: record.s3.object.key,
            error: error instanceof Error ? error.message : 'Unknown error',
          };
        }
      })
    );

    console.log('All records processed successfully:', results);
    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Extraction completed', results }),
    };
  } catch (error) {
    console.error('Handler error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Extraction failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
    };
  }
};

async function processRecord(record: S3EventRecord) {
  const bucket = record.s3.bucket.name;
  const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));
  console.log(`Processing file - Bucket: ${bucket}, Key: ${key}`);

  const fileId = key.match(/uploads\/([^.]+)\./)?.[1];
  if (!fileId) throw new Error(`Invalid key format: ${key}`);
  console.log(`Extracted fileId: ${fileId}`);

  console.log('Downloading file from S3...');
  const fileBuffer = await storageService.downloadFile(bucket, key);
  console.log(`File downloaded, size: ${fileBuffer.length} bytes`);

  const extension = key.split('.').pop()?.toLowerCase() || '';
  const contentType = CONTENT_TYPES[extension] || 'application/octet-stream';
  console.log(`File extension: ${extension}, Content-Type: ${contentType}`);

  const extractor = extractors.find(e => e.canHandle(contentType, extension));
  console.log(`Extractor found: ${extractor ? extractor.constructor.name : 'none'}`);

  const metadata = extractor
    ? await (extractor instanceof ImageExtractor
        ? extractor.extract(fileBuffer, extension)
        : extractor.extract(fileBuffer))
    : { numberOfPages: null, extractedText: null };
  console.log('Metadata extracted:', metadata);

  console.log('Updating DynamoDB...');
  await repository.update(fileId, {
    numberOfPages: metadata.numberOfPages,
    extractedText: metadata.extractedText,
    processingStatus: 'completed',
    processedAt: new Date().toISOString(),
  });
  console.log('DynamoDB updated successfully');

  return { success: true, fileId, key, extractedMetadata: metadata };
}