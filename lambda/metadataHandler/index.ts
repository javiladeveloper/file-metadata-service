import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { DynamoDBRepository } from './services/DynamoDBRepository';

const DYNAMODB_TABLE = process.env.DYNAMODB_TABLE_NAME!;

const repository = new DynamoDBRepository(
  DynamoDBDocumentClient.from(new DynamoDBClient({})),
  DYNAMODB_TABLE
);

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const fileId = event.pathParameters?.fileId;

    if (!fileId) {
      return response(400, { message: 'File ID is required' });
    }

    const metadata = await repository.findById(fileId);

    if (!metadata) {
      return response(404, { message: `File ${fileId} not found` });
    }

    return response(200, {
      fileId: metadata.fileId,
      fileName: metadata.fileName,
      fileSize: metadata.fileSize,
      fileType: metadata.fileType,
      uploadedAt: metadata.uploadedAt,
      lastUpdated: metadata.lastUpdated,
      author: metadata.author,
      expirationDate: metadata.expirationDate,
      numberOfPages: metadata.numberOfPages,
      extractedText: metadata.extractedText,
      processingStatus: metadata.processingStatus,
      processedAt: metadata.processedAt,
      s3Location: metadata.s3Location,
    });
  } catch (error) {
    console.error('Metadata retrieval error:', error);
    return response(500, {
      message: 'Failed to retrieve metadata',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

function response(statusCode: number, body: any): APIGatewayProxyResult {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
    },
    body: JSON.stringify(body),
  };
}