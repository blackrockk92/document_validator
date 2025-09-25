#!/usr/bin/env node

// Test script to simulate N8N callback
const fetch = require('node-fetch');

const testValidCallback = async () => {
  console.log('Testing valid N8N callback...');

  const response = await fetch('http://localhost:3000/api/documents/validate-callback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      documentId: 'cmfy3qhfe000tr8c7xpt6vyuh', // Use a real document ID from your logs
      isValid: true,
      validationNotes: 'Test validation successful',
      validatedAt: new Date().toISOString()
    })
  });

  const result = await response.json();
  console.log('Valid callback response:', result);
};

const testInvalidCallback = async () => {
  console.log('\nTesting invalid N8N callback (empty object)...');

  const response = await fetch('http://localhost:3000/api/documents/validate-callback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      '': ''
    })
  });

  const result = await response.json();
  console.log('Invalid callback response:', result);
};

const testMalformedCallback = async () => {
  console.log('\nTesting malformed N8N callback...');

  const response = await fetch('http://localhost:3000/api/documents/validate-callback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      documentId: 'test-id',
      // Missing isValid field
      validationNotes: 'Test note'
    })
  });

  const result = await response.json();
  console.log('Malformed callback response:', result);
};

const runTests = async () => {
  try {
    await testValidCallback();
    await testInvalidCallback();
    await testMalformedCallback();
  } catch (error) {
    console.error('Test error:', error);
  }
};

// Only run if fetch is available (Node.js 18+) or node-fetch is installed
if (typeof fetch !== 'undefined' || require('node-fetch')) {
  runTests();
} else {
  console.log('Please install node-fetch: npm install node-fetch');
}