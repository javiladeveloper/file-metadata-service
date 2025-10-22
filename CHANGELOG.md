# Changelog

All notable changes to this project will be documented in this file.

## [2.0.0] - 2025-10-21

### Fixed
- **Lambda handler export issue**: Resolved esbuild configuration issue causing handlers to not export properly in CommonJS format
  - Configured `Format: cjs` for all Lambda functions in `template.yaml`
  - Set `Platform: node` for proper Node.js runtime compatibility
  - Disabled minification to improve debugging experience

- **Logging improvements**: Implemented comprehensive logging system across the application
  - Detailed request/response logging in `metadataExtractor/index.ts`
  - Debug logging for multipart form parsing in `uploadHandler/index.ts`
  - Enhanced visibility into event processing, file operations, and database updates

- **Multipart form parsing bug**: Corrected header access logic in upload handler
  - Resolved case-sensitive header lookup for `Content-Type`
  - Implemented fallback for both lowercase and uppercase header names
  - Enhanced boundary detection and parsing reliability

### Changed
- Refactored `template.yaml` with optimized esbuild configuration
- Enhanced error handling and logging across all Lambda handlers
- Expanded troubleshooting documentation in `README.md`
- Updated `ARCHITECTURE.md` with current project structure

### Technical Details

#### Build Configuration Changes
```yaml
BuildProperties:
  Minify: false
  Target: 'es2020'
  Format: cjs
  Platform: node
```

#### Modified Files
- `lambda/metadataExtractor/index.ts`
- `lambda/metadataExtractor/extractors/ImageExtractor.ts`
- `lambda/uploadHandler/index.ts`
- `template.yaml`
- `README.md`
- `ARCHITECTURE.md`

## [1.0.0] - Initial Release

### Added
- File upload functionality via multipart/form-data
- Automatic metadata extraction for PDFs, images, and text files
- S3 storage with encryption and versioning
- DynamoDB persistence with PITR
- API Gateway REST endpoints
- AWS SAM infrastructure as code
- TypeScript implementation following SOLID principles
- Strategy pattern for file type handling
- Repository pattern for data persistence
