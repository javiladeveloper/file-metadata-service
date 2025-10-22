import { DynamoDBDocumentClient, GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

export class DynamoDBRepository {
  constructor(
    private readonly docClient: DynamoDBDocumentClient,
    private readonly tableName: string
  ) {}

  async update(fileId: string, updates: Record<string, any>): Promise<void> {
    const existing = await this.docClient.send(
      new GetCommand({ TableName: this.tableName, Key: { fileId } })
    );

    if (!existing.Item) {
      throw new Error(`File ${fileId} not found`);
    }

    const expressions: string[] = [];
    const names: Record<string, string> = {};
    const values: Record<string, any> = {};

    Object.entries(updates).forEach(([key, value], i) => {
      expressions.push(`#attr${i} = :val${i}`);
      names[`#attr${i}`] = key;
      values[`:val${i}`] = value;
    });

    expressions.push(`#lastUpdated = :lastUpdated`);
    names['#lastUpdated'] = 'lastUpdated';
    values[':lastUpdated'] = new Date().toISOString();

    await this.docClient.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { fileId },
        UpdateExpression: `SET ${expressions.join(', ')}`,
        ExpressionAttributeNames: names,
        ExpressionAttributeValues: values,
      })
    );
  }
}