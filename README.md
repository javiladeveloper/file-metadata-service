# File Metadata Service

Serverless file upload and metadata extraction API built with TypeScript, AWS Lambda, S3, DynamoDB, and API Gateway.

## Quick Start

```bash
sam build
sam deploy --guided
```

## API Endpoints

- `POST /upload` - Upload files with metadata
- `GET /metadata/{fileId}` - Retrieve file metadata

## Architecture

```
Client → API Gateway → Lambda (Upload) → S3
                     ↓                    ↓
                 DynamoDB ← Lambda (Extract)
```

1. Client uploads file via POST /upload
2. File stored in S3, initial metadata saved to DynamoDB
3. S3 event triggers metadata extraction Lambda
4. Lambda extracts metadata (pages, text) and updates DynamoDB
5. Client retrieves metadata via GET /metadata/{fileId}

## Features

- Multipart form-data file uploads
- Automatic metadata extraction for PDFs, images, and text files
- PDF: page count + text extraction (500 chars)
- Images: file type identification
- Text: content extraction
- Processing status tracking (pending → completed)

## Tech Stack

- **Runtime**: Node.js 18.x, TypeScript
- **Compute**: AWS Lambda (3 functions)
- **Storage**: S3 (encrypted, versioned)
- **Database**: DynamoDB (PITR enabled)
- **API**: API Gateway REST
- **IaC**: AWS SAM
- **Build**: esbuild

## Project Structure

```
lambda/
  uploadHandler/       # Handles file uploads
  metadataHandler/     # Retrieves file metadata
  metadataExtractor/   # Extracts metadata from uploaded files
template.yaml          # SAM infrastructure definition
```

## Deployment

```bash
# Install dependencies
npm install
cd lambda/uploadHandler && npm install && cd ../..
cd lambda/metadataHandler && npm install && cd ../..
cd lambda/metadataExtractor && npm install && cd ../..

# Build and deploy
sam build
sam deploy --guided
```

### Configuration Parameters

- **Environment**: dev/staging/prod
- **S3BucketName**: file-metadata-bucket
- **DynamoDBTableName**: FileMetadata

## Usage

### Upload File

```bash
curl -X POST {API_URL}/upload \
  -F "file=@document.pdf" \
  -F "author=John Doe" \
  -F "expirationDate=2025-12-31T23:59:59Z"
```

Response:
```json
{
  "fileId": "uuid",
  "fileName": "document.pdf",
  "fileSize": 74968,
  "processingStatus": "pending"
}
```

### Retrieve Metadata

```bash
curl {API_URL}/metadata/{fileId}
```

Response:
```json
{
  "fileId": "uuid",
  "fileName": "document.pdf",
  "numberOfPages": 6,
  "extractedText": "...",
  "processingStatus": "completed",
  "s3Location": { "bucket": "...", "key": "..." }
}
```

## Monitoring

```bash
# View logs
sam logs -n MetadataExtractorFunction --tail

# Check DynamoDB
aws dynamodb scan --table-name FileMetadata-dev

# List S3 files
aws s3 ls s3://{bucket-name}/uploads/
```

## Cleanup

```bash
aws s3 rm s3://{bucket-name} --recursive
sam delete --stack-name {stack-name}
```

## Troubleshooting

### Metadata stays pending

**Check CloudWatch logs for MetadataExtractorFunction**:
```bash
# View logs
aws logs tail /aws/lambda/metadata-extractor-dev --follow

# Or with SAM
sam logs -n MetadataExtractorFunction --tail
```

Common causes:
- S3 event trigger not configured
- Lambda lacks S3 read permissions
- File uploaded outside `uploads/` prefix
- DynamoDB item not found

### Lambda executes but no logs appear

**Problem**: Lambda initializes and exits immediately without processing

**Solution**: Ensure esbuild configuration uses CommonJS format:
```yaml
# In template.yaml
BuildMethod: esbuild
BuildProperties:
  Format: cjs          # Required for Lambda
  Platform: node       # Required for Node.js runtime
  Target: 'es2020'
```

### File upload returns "No file provided"

**Check upload handler logs**:
```bash
aws logs tail /aws/lambda/upload-handler-dev --follow
```

Common causes:
- Incorrect Content-Type header (should include `multipart/form-data`)
- Missing boundary in Content-Type
- File field name not "file"
- Body not base64 encoded by API Gateway

**Verify API Gateway binary media types**:
- `multipart/form-data` must be in binary media types list
- Check API Gateway settings → Binary Media Types

### Build fails

**Install esbuild**:
```bash
npm install --save-dev esbuild
```

**Ensure all Lambda dependencies are installed**:
```bash
cd lambda/uploadHandler && npm install && cd ../..
cd lambda/metadataHandler && npm install && cd ../..
cd lambda/metadataExtractor && npm install && cd ../..
```

### Deployment errors

**Verify IAM permissions**:
- Lambda execution role needs S3, DynamoDB access
- CloudFormation needs permissions to create resources

**Check stack events**:
```bash
aws cloudformation describe-stack-events --stack-name test
```