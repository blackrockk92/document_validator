const http = require('http');

// Test webhook payload
const testPayload = {
  documentId: 'test-doc-123',
  documentType: 'invoice',
  fileContentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
};

// Webhook URL - replace with your actual n8n webhook URL
const webhookUrl = 'http://localhost:5678/webhook/document-validator-a8f2c3d1-4b5e-6f7g-8h9i-0j1k2l3m4n5o';

console.log('Testing Document Validator Workflow...');
console.log('Payload:', JSON.stringify(testPayload, null, 2));

const postData = JSON.stringify(testPayload);

const options = {
  hostname: 'localhost',
  port: 5678,
  path: '/webhook/document-validator-a8f2c3d1-4b5e-6f7g-8h9i-0j1k2l3m4n5o',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  console.log(`Headers:`, res.headers);

  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('Response:');
    try {
      const jsonResponse = JSON.parse(data);
      console.log(JSON.stringify(jsonResponse, null, 2));
    } catch (e) {
      console.log('Raw response:', data);
    }
  });
});

req.on('error', (e) => {
  console.error(`Request error: ${e.message}`);
});

req.write(postData);
req.end();