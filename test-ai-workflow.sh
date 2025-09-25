#!/bin/bash

echo "🤖 Testing AI Document Validation Workflow"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if N8N is running
echo -e "${BLUE}1. Checking if N8N is running...${NC}"
if curl -s "http://localhost:5678" > /dev/null; then
    echo -e "${GREEN}✅ N8N is running on localhost:5678${NC}"
else
    echo -e "${RED}❌ N8N is NOT running. Please start N8N first:${NC}"
    echo "   npx n8n"
    exit 1
fi

# Check if Next.js app is running
echo ""
echo -e "${BLUE}2. Checking if Next.js app is running...${NC}"
if curl -s "http://localhost:3000" > /dev/null; then
    echo -e "${GREEN}✅ Next.js app is running on localhost:3000${NC}"
else
    echo -e "${RED}❌ Next.js app is NOT running. Please start it first:${NC}"
    echo "   npm run dev"
    exit 1
fi

# Test the debug endpoint with AI payload
echo ""
echo -e "${BLUE}3. Testing debug endpoint with AI validation payload...${NC}"
DEBUG_RESPONSE=$(curl -s -X POST http://localhost:3000/api/debug/n8n-payload \
  -H "Content-Type: application/json" \
  -d '{
    "documentId": "test-ai-123",
    "fileName": "test-invoice.pdf",
    "originalName": "test-invoice.pdf",
    "filePath": "/uploads/test-invoice.pdf",
    "fileSize": 12345,
    "mimeType": "application/pdf",
    "documentType": "Invoice",
    "uploadedBy": "AI Test User",
    "callbackUrl": "http://localhost:3000/api/documents/validate-callback",
    "fileContentUrl": "http://localhost:3000/api/uploads/test-invoice.pdf"
  }')

if echo "$DEBUG_RESPONSE" | grep -q "allFieldsPresent.*true"; then
    echo -e "${GREEN}✅ Debug endpoint working correctly for AI payload${NC}"
else
    echo -e "${RED}❌ Debug endpoint failed:${NC}"
    echo "$DEBUG_RESPONSE"
    exit 1
fi

# Test N8N AI webhook with different document types
echo ""
echo -e "${BLUE}4. Testing AI Document Analysis...${NC}"

# Test 1: Invoice document
echo -e "${YELLOW}   Testing Invoice validation...${NC}"
INVOICE_RESPONSE=$(curl -s -w "HTTP_CODE:%{http_code}" -X POST http://localhost:5678/webhook/87c04fdf-8cba-4a97-85f3-28d01e0ac092 \
  -H "Content-Type: application/json" \
  -d '{
    "documentId": "test-invoice-ai-001",
    "fileName": "sample-invoice.pdf",
    "originalName": "sample-invoice.pdf",
    "filePath": "/uploads/sample-invoice.pdf",
    "fileSize": 25600,
    "mimeType": "application/pdf",
    "documentType": "Invoice",
    "uploadedBy": "AI Test User",
    "callbackUrl": "http://localhost:3000/api/documents/validate-callback",
    "fileContentUrl": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
  }')

HTTP_CODE=$(echo "$INVOICE_RESPONSE" | grep "HTTP_CODE:" | cut -d: -f2)
RESPONSE_BODY=$(echo "$INVOICE_RESPONSE" | sed 's/HTTP_CODE:.*$//')

if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "201" ]; then
    echo -e "${GREEN}   ✅ Invoice test: N8N responded successfully${NC}"
else
    echo -e "${RED}   ❌ Invoice test: N8N responded with code $HTTP_CODE${NC}"
    echo "   Response: $RESPONSE_BODY"
fi

# Wait a bit for processing
sleep 2

# Test 2: Contract document
echo -e "${YELLOW}   Testing Contract validation...${NC}"
CONTRACT_RESPONSE=$(curl -s -w "HTTP_CODE:%{http_code}" -X POST http://localhost:5678/webhook/87c04fdf-8cba-4a97-85f3-28d01e0ac092 \
  -H "Content-Type: application/json" \
  -d '{
    "documentId": "test-contract-ai-002",
    "fileName": "sample-contract.pdf",
    "originalName": "sample-contract.pdf",
    "filePath": "/uploads/sample-contract.pdf",
    "fileSize": 45300,
    "mimeType": "application/pdf",
    "documentType": "Contract",
    "uploadedBy": "AI Test User",
    "callbackUrl": "http://localhost:3000/api/documents/validate-callback",
    "fileContentUrl": "https://www.africau.edu/images/default/sample.pdf"
  }')

HTTP_CODE=$(echo "$CONTRACT_RESPONSE" | grep "HTTP_CODE:" | cut -d: -f2)
if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "201" ]; then
    echo -e "${GREEN}   ✅ Contract test: N8N responded successfully${NC}"
else
    echo -e "${RED}   ❌ Contract test: N8N responded with code $HTTP_CODE${NC}"
fi

# Test 3: Non-PDF file (should be rejected)
echo -e "${YELLOW}   Testing non-PDF file rejection...${NC}"
NON_PDF_RESPONSE=$(curl -s -w "HTTP_CODE:%{http_code}" -X POST http://localhost:5678/webhook/87c04fdf-8cba-4a97-85f3-28d01e0ac092 \
  -H "Content-Type: application/json" \
  -d '{
    "documentId": "test-non-pdf-003",
    "fileName": "sample-image.jpg",
    "originalName": "sample-image.jpg",
    "filePath": "/uploads/sample-image.jpg",
    "fileSize": 15600,
    "mimeType": "image/jpeg",
    "documentType": "Invoice",
    "uploadedBy": "AI Test User",
    "callbackUrl": "http://localhost:3000/api/documents/validate-callback",
    "fileContentUrl": "http://localhost:3000/api/uploads/sample-image.jpg"
  }')

HTTP_CODE=$(echo "$NON_PDF_RESPONSE" | grep "HTTP_CODE:" | cut -d: -f2)
if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "201" ]; then
    echo -e "${GREEN}   ✅ Non-PDF test: N8N responded (should reject non-PDF)${NC}"
else
    echo -e "${RED}   ❌ Non-PDF test: N8N responded with code $HTTP_CODE${NC}"
fi

echo ""
echo -e "${BLUE}5. Checking callback responses...${NC}"
echo -e "${YELLOW}   Wait 10 seconds for AI processing to complete...${NC}"
sleep 10

# Check recent callback logs
echo ""
echo -e "${BLUE}6. Recent validation results:${NC}"
echo -e "${YELLOW}   (Check your Next.js console for detailed AI analysis results)${NC}"

echo ""
echo -e "${GREEN}🎉 AI Workflow Test Completed!${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "1. Check N8N execution logs for AI processing details"
echo "2. Monitor Next.js console for validation callback results"
echo "3. Look for detailed AI analysis in the validation notes"
echo "4. Test with real document uploads at http://localhost:3000/upload"
echo ""
echo -e "${BLUE}Expected AI Analysis Format:${NC}"
echo "- Document type matching analysis"
echo "- Confidence score (0-100%)"
echo "- Detected document type"
echo "- AI reasoning explanation"
echo "- Red flags if any issues found"
echo ""
echo -e "${YELLOW}💡 Tip: Upload different document types to see AI validation in action!${NC}"