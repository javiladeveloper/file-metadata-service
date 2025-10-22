# Architecture - SOLID Principles & Design Patterns

## Overview

This project implements a serverless file processing system following SOLID principles and enterprise design patterns.

## SOLID Principles

### Single Responsibility Principle

Each class has one responsibility:

- `S3StorageService` - S3 operations only
- `DynamoDBMetadataRepository` - DynamoDB persistence only
- `PDFMetadataExtractor` - PDF processing only
- `TextMetadataExtractor` - Text file processing only
- `ImageMetadataExtractor` - Image processing only

### Open/Closed Principle

System is extensible without modification. Adding support for new file types:

```typescript
export class VideoMetadataExtractor implements IMetadataExtractor {
  canHandle(contentType: string, extension: string): boolean {
    return contentType.startsWith('video/');
  }

  async extract(buffer: Buffer): Promise<ExtractedMetadata> {
    // Implementation
  }
}

// Register without modifying existing code
extractorFactory.addExtractor(new VideoMetadataExtractor());
```

### Liskov Substitution Principle

All `IMetadataExtractor` implementations are interchangeable:

```typescript
const extractor: IMetadataExtractor = extractorFactory.getExtractor(contentType, extension);
const metadata = await extractor.extract(buffer);
```

### Interface Segregation Principle

Specific interfaces instead of monolithic ones:

- `IStorageService` - Storage operations
- `IMetadataRepository` - Persistence operations
- `IMetadataExtractor` - Metadata extraction

### Dependency Inversion Principle

High-level modules depend on abstractions:

```typescript
const storageService: IStorageService = new S3StorageService(s3Client);
const repository: IMetadataRepository = new DynamoDBMetadataRepository(docClient, table);
```

## Design Patterns

### Strategy Pattern

Different extraction strategies per file type:

```typescript
const extractors = [
  new PDFExtractor(),
  new TextExtractor(),
  new ImageExtractor(),
];

const extractor = extractors.find(e => e.canHandle(contentType, extension));
```

Strategies: `PDFExtractor`, `TextExtractor`, `ImageExtractor`

Each extractor implements:
- `canHandle(contentType: string, extension: string): boolean`
- `extract(buffer: Buffer): Promise<ExtractedMetadata>`

### Repository Pattern

Abstraction over data persistence:

```typescript
class DynamoDBRepository {
  async save(metadata: FileMetadata): Promise<void>;
  async get(fileId: string): Promise<FileMetadata | null>;
  async update(fileId: string, updates: Record<string, any>): Promise<void>;
}
```

Implementation handles:
- Dynamic update expressions for flexible partial updates
- Automatic `lastUpdated` timestamp
- Error handling and validation

Allows swapping DynamoDB for PostgreSQL without changing business logic.

### Service Layer Pattern

Business logic encapsulated in services:

- `S3StorageService` - File management
- `DynamoDBMetadataRepository` - Metadata management

### Factory Pattern

Creates extractors based on file type:

```typescript
class MetadataExtractorFactory {
  private extractors: IMetadataExtractor[] = [
    new PDFMetadataExtractor(),
    new TextMetadataExtractor(),
    new ImageMetadataExtractor(),
  ];

  getExtractor(contentType: string, extension: string): IMetadataExtractor | null {
    return this.extractors.find(e => e.canHandle(contentType, extension)) || null;
  }

  addExtractor(extractor: IMetadataExtractor): void {
    this.extractors.push(extractor);
  }
}
```

## Project Structure

```
lambda/
  uploadHandler/
    index.ts                 # Main handler
    services/
      S3StorageService.ts    # S3 operations
      DynamoDBRepository.ts  # DynamoDB persistence
    types/
      index.ts               # Domain models

  metadataHandler/
    index.ts                 # Main handler
    services/
      DynamoDBRepository.ts  # DynamoDB persistence
    types/
      index.ts               # Domain models

  metadataExtractor/
    index.ts                 # Main handler
    services/
      S3StorageService.ts    # S3 operations
      DynamoDBRepository.ts  # DynamoDB persistence
    extractors/              # Strategy implementations
      PDFExtractor.ts        # PDF processing
      TextExtractor.ts       # Text file processing
      ImageExtractor.ts      # Image processing
    types/
      index.ts               # Domain models

template.yaml                # SAM infrastructure definition
```

## Benefits

### Maintainability
- Single responsibility per class
- Changes are localized
- Low coupling between components

### Testability
- Interfaces enable mocking
- Independent unit testing
- Dependency injection

### Scalability
- Easy to add new file types
- Swappable service providers
- Extensible without modification

### Reusability
- Shared services across lambdas
- DRY principle
- Decoupled components

## Extensibility Examples

### Adding DOCX Support

```typescript
export class DOCXMetadataExtractor implements IMetadataExtractor {
  canHandle(contentType: string, extension: string): boolean {
    return extension === 'docx';
  }

  async extract(buffer: Buffer): Promise<ExtractedMetadata> {
    // DOCX extraction logic
  }
}

// Register in factory constructor
this.extractors.push(new DOCXMetadataExtractor());
```

### Switching to PostgreSQL

```typescript
export class PostgreSQLMetadataRepository implements IMetadataRepository {
  async save(metadata: FileMetadata): Promise<void> {
    // PostgreSQL implementation
  }

  async findById(fileId: string): Promise<FileMetadata | null> {
    // PostgreSQL implementation
  }

  async update(fileId: string, updates: Partial<FileMetadata>): Promise<void> {
    // PostgreSQL implementation
  }
}

// Change one line in handlers
const repository = new PostgreSQLMetadataRepository(pgClient, config);
```

## Testing Strategy

```typescript
const mockStorage: IStorageService = {
  uploadFile: jest.fn(),
  downloadFile: jest.fn()
};

const mockRepository: IMetadataRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  update: jest.fn()
};

// Unit test with mocks
test('uploads file successfully', async () => {
  const handler = new UploadHandler(mockStorage, mockRepository);
  // Test without external dependencies
});
```

## Key Takeaways

- Interfaces enable loose coupling
- Strategy pattern allows runtime behavior selection
- Repository pattern abstracts data access
- Factory pattern centralizes object creation
- Dependency injection improves testability
- Code is extensible without modification