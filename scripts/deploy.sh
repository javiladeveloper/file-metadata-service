#!/bin/bash

# Deployment script for File Metadata Service (TypeScript + Serverless)
# This script builds TypeScript code and deploys to AWS using SAM

set -e

echo "========================================="
echo "File Metadata Service Deployment"
echo "100% Serverless with TypeScript"
echo "========================================="

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "Error: AWS CLI is not installed. Please install it first."
    exit 1
fi

# Check if SAM CLI is installed
if ! command -v sam &> /dev/null; then
    echo "Error: AWS SAM CLI is not installed. Please install it first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install it first."
    exit 1
fi

# Get environment parameter (default: dev)
ENVIRONMENT=${1:-dev}
echo "Deploying to environment: $ENVIRONMENT"

# Install root dependencies (if not installed)
if [ ! -d "node_modules" ]; then
    echo ""
    echo "Installing root dependencies..."
    npm install
fi

# Install Lambda dependencies for each function
echo ""
echo "Installing Lambda function dependencies..."

cd lambda/uploadHandler
npm install --production
cd ../..

cd lambda/metadataHandler
npm install --production
cd ../..

cd lambda/metadataExtractor
npm install --production
cd ../..

# Build SAM application (TypeScript will be compiled by SAM using esbuild)
echo ""
echo "Building SAM application..."
sam build

# Deploy SAM application
echo ""
echo "Deploying SAM application..."
sam deploy \
  --parameter-overrides Environment=$ENVIRONMENT \
  --no-confirm-changeset \
  --no-fail-on-empty-changeset

# Get stack outputs
echo ""
echo "Deployment completed successfully!"
echo ""
echo "Getting stack outputs..."
aws cloudformation describe-stacks \
  --stack-name file-metadata-service \
  --query 'Stacks[0].Outputs' \
  --output table

echo ""
echo "========================================="
echo "Deployment Summary:"
echo "- Architecture: 100% Serverless"
echo "- Language: TypeScript"
echo "- API: API Gateway + Lambda"
echo "- Storage: S3 + DynamoDB"
echo ""
echo "Test your API:"
echo "1. Use the upload endpoint from outputs above"
echo "2. Check examples/curl-examples.sh for test commands"
echo "========================================="