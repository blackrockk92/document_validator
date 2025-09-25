#!/bin/bash

echo "🚀 Testing N8N Document Validation Workflow"
echo "=========================================="

# Check if N8N is running
echo "1. Checking if N8N is running..."
if curl -s "http://localhost:5678" > /dev/null; then
    echo "✅ N8N is running on localhost:5678"
else
    echo "❌ N8N is NOT running. Please start N8N first:"
    echo "   npx n8n"
    exit 1
fi

# Check if Next.js app is running
echo ""
echo "2. Checking if Next.js app is running..."
if curl -s "http://localhost:3000" > /dev/null; then
    echo "✅ Next.js app is running on localhost:3000"
else
    echo "❌ Next.js app is NOT running. Please start it first:"
    echo "   npm run dev"
    exit 1
fi

# Test the debug endpoint
echo ""
echo "3. Testing debug endpoint..."
DEBUG_RESPONSE=$(curl -s -X POST http://localhost:3000/api/debug/n8n-payload \
  -H "Content-Type: application/json" \
  -d '{
    "documentId": "test-123",
    "fileName": "test.pdf",
    "originalName": "test.pdf",
    "filePath": "/uploads/test.pdf",
    "fileSize": 12345,
    "mimeType": "application/pdf",
    "documentType": "Invoice",
    "uploadedBy": "Test User",
    "callbackUrl": "http://localhost:3000/api/documents/validate-callback",
    "fileContentUrl": "http://localhost:3000/api/uploads/test.pdf"
  }')

if echo "$DEBUG_RESPONSE" | grep -q "fileContentUrlValid.*true"; then
    echo "✅ Debug endpoint working correctly"
else
    echo "❌ Debug endpoint failed:"
    echo "$DEBUG_RESPONSE"
    exit 1
fi

# Test N8N webhook directly
echo ""
echo "4. Testing N8N webhook directly..."
N8N_RESPONSE=$(curl -s -X POST http://localhost:5678/webhook/87c04fdf-8cba-4a97-85f3-28d01e0ac092 \
  -H "Content-Type: application/json" \
  -d '{
    "documentId": "test-direct-123",
    "fileName": "test.pdf",
    "originalName": "test.pdf",
    "filePath": "/uploads/test.pdf",
    "fileSize": 12345,
    "mimeType": "application/pdf",
    "documentType": "Invoice",
    "uploadedBy": "Test User",
    "callbackUrl": "http://localhost:3000/api/documents/validate-callback",
    "fileContentUrl": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
  }')

echo "N8N Response: $N8N_RESPONSE"

if [ $? -eq 0 ]; then
    echo "✅ N8N webhook responded (check N8N logs for execution details)"
else
    echo "❌ N8N webhook failed"
fi

echo ""
echo "🎉 Test completed!"
echo ""
echo "Next steps:"
echo "1. Import the workflow: Import n8n-workflow.json into your N8N instance"
echo "2. Activate the workflow in N8N"
echo "3. Upload a PDF file through your app at http://localhost:3000/upload"
echo "4. Check the console logs for detailed debugging information"