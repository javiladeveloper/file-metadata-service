import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { Readable } from 'stream';

export class S3StorageService {
  constructor(private readonly s3Client: S3Client) {}

  async downloadFile(bucket: string, key: string): Promise<Buffer> {
    const response = await this.s3Client.send(
      new GetObjectCommand({ Bucket: bucket, Key: key })
    );

    if (!response.Body) throw new Error('Empty S3 response');

    const chunks: Buffer[] = [];
    for await (const chunk of response.Body as Readable) {
      chunks.push(Buffer.from(chunk));
    }

    return Buffer.concat(chunks);
  }
}