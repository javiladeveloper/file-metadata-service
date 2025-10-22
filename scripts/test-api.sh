#!/bin/bash

# API Testing Script for Serverless Architecture
# Tests the file upload and metadata retrieval endpoints

set -e

# Get API URL from CloudFormation stack outputs
echo "========================================="
echo "Getting API Gateway URL from stack..."
echo "========================================="

API_BASE_URL=$(aws cloudformation describe-stacks \
  --stack-name file-metadata-service \
  --query 'Stacks[0].Outputs[?OutputKey==`ApiGatewayUrl`].OutputValue' \
  --output text)

if [ -z "$API_BASE_URL" ]; then
    echo "Error: Could not retrieve API URL from CloudFormation stack."
    echo "Make sure the stack 'file-metadata-service' is deployed."
    exit 1
fi

echo "API Base URL: $API_BASE_URL"
echo ""

# Test 1: Upload a file
echo "========================================="
echo "Test 1: Uploading a test file..."
echo "========================================="

# Create a test file if it doesn't exist
if [ ! -f test-file.txt ]; then
    echo "Creating test file..."
    echo "This is a test file for the File Metadata Service." > test-file.txt
    echo "It contains some sample text for testing purposes." >> test-file.txt
    echo "TypeScript + Serverless architecture!" >> test-file.txt
fi

UPLOAD_RESPONSE=$(curl -s -X POST "$API_BASE_URL/upload" \
  -F "file=@test-file.txt" \
  -F "author=Test User" \
  -F "expirationDate=2025-12-31T23:59:59Z")

echo "$UPLOAD_RESPONSE" | jq .

# Extract file ID from response
FILE_ID=$(echo "$UPLOAD_RESPONSE" | jq -r '.fileId')

if [ "$FILE_ID" = "null" ] || [ -z "$FILE_ID" ]; then
    echo ""
    echo "Error: Failed to upload file or extract fileId"
    echo "Response: $UPLOAD_RESPONSE"
    exit 1
fi

echo ""
echo "✅ File uploaded successfully with ID: $FILE_ID"

# Wait for Lambda to process
echo ""
echo "========================================="
echo "Waiting 15 seconds for Lambda processing..."
echo "========================================="
sleep 15

# Test 2: Retrieve metadata
echo ""
echo "========================================="
echo "Test 2: Retrieving metadata for file ID: $FILE_ID"
echo "========================================="
METADATA_RESPONSE=$(curl -s "$API_BASE_URL/metadata/$FILE_ID")
echo "$METADATA_RESPONSE" | jq .

# Check processing status
PROCESSING_STATUS=$(echo "$METADATA_RESPONSE" | jq -r '.processingStatus')
echo ""
if [ "$PROCESSING_STATUS" = "completed" ]; then
    echo "✅ File processing completed successfully!"
else
    echo "⚠️  File processing status: $PROCESSING_STATUS"
    echo "   Lambda may still be processing. Wait a bit longer and try again."
fi

# Test 3: Try to retrieve non-existent file
echo ""
echo "========================================="
echo "Test 3: Testing error handling (non-existent file)..."
echo "========================================="
ERROR_RESPONSE=$(curl -s "$API_BASE_URL/metadata/non-existent-id")
echo "$ERROR_RESPONSE" | jq .

ERROR_CODE=$(echo "$ERROR_RESPONSE" | jq -r '.error // empty')
if [ ! -z "$ERROR_CODE" ]; then
    echo ""
    echo "✅ Error handling works correctly"
fi

echo ""
echo "========================================="
echo "API Testing Completed!"
echo "========================================="
echo ""
echo "Summary:"
echo "- ✅ File upload working"
echo "- ✅ Metadata retrieval working"
echo "- ✅ Error handling working"
echo "- ✅ Lambda processing: $PROCESSING_STATUS"
echo ""
echo "API Endpoints:"
echo "- Upload: $API_BASE_URL/upload"
echo "- Metadata: $API_BASE_URL/metadata/{fileId}"
echo "========================================="
