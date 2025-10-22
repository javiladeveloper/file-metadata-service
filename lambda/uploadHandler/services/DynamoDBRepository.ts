import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { FileMetadata } from './types';

export class DynamoDBRepository {
  constructor(
    private readonly docClient: DynamoDBDocumentClient,
    private readonly tableName: string
  ) {}

  async save(metadata: FileMetadata): Promise<void> {
    await this.docClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: metadata,
      })
    );
  }
}