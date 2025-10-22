import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

export class S3StorageService {
  constructor(private readonly s3Client: S3Client) {}

  async uploadFile(params: {
    bucket: string;
    key: string;
    body: Buffer;
    contentType: string;
    metadata?: Record<string, string>;
  }): Promise<void> {
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: params.bucket,
        Key: params.key,
        Body: params.body,
        ContentType: params.contentType,
        Metadata: params.metadata,
      })
    );
  }
}