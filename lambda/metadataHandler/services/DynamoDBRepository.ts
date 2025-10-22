import { DynamoDBDocumentClient, GetCommand } from '@aws-sdk/lib-dynamodb';
import { FileMetadata } from './types';

export class DynamoDBRepository {
  constructor(
    private readonly docClient: DynamoDBDocumentClient,
    private readonly tableName: string
  ) {}

  async findById(fileId: string): Promise<FileMetadata | null> {
    const result = await this.docClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { fileId },
      })
    );
    return (result.Item as FileMetadata) || null;
  }
}