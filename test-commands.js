/**
 * Test Script for WhatsApp-Driven Google Drive Assistant
 * 
 * This script simulates WhatsApp messages to test the functionality of the n8n workflow
 * without requiring an actual WhatsApp account. It sends HTTP requests to the n8n webhook
 * endpoint with the same format as Twilio WhatsApp messages.
 * 
 * Usage: node test-commands.js <command>
 * 
 * Examples:
 *   node test-commands.js "LIST /Documents"
 *   node test-commands.js "DELETE /Documents/report.pdf CONFIRM"
 *   node test-commands.js "MOVE /Documents/report.pdf /Archive"
 *   node test-commands.js "SUMMARY /Documents"
 *   node test-commands.js "HELP"
 */

const http = require('http');
const https = require('https');
const url = require('url');
const querystring = require('querystring');
require('dotenv').config();

// Configuration
const config = {
  n8nProtocol: process.env.N8N_PROTOCOL || 'http',
  n8nHost: process.env.N8N_HOST || 'localhost',
  n8nPort: process.env.N8N_PORT || '5678',
  webhookPath: '/webhook/whatsapp-drive-assistant',
  fromNumber: 'whatsapp:+1234567890', // Simulated sender
  toNumber: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+0987654321' // Your Twilio WhatsApp number
};

// Get command from command line arguments
const command = process.argv[2];

if (!command) {
  console.error('Please provide a command to test.');
  console.log('Usage: node test-commands.js "<command>"');
  console.log('Examples:');
  console.log('  node test-commands.js "LIST /Documents"');
  console.log('  node test-commands.js "DELETE /Documents/report.pdf CONFIRM"');
  console.log('  node test-commands.js "MOVE /Documents/report.pdf /Archive"');
  console.log('  node test-commands.js "SUMMARY /Documents"');
  console.log('  node test-commands.js "HELP"');
  process.exit(1);
}

// Prepare the request data (simulating a Twilio WhatsApp webhook)
const postData = querystring.stringify({
  Body: command,
  From: config.fromNumber,
  To: config.toNumber
});

// Prepare the request options
const parsedUrl = url.parse(`${config.n8nProtocol}://${config.n8nHost}:${config.n8nPort}${config.webhookPath}`);
const options = {
  hostname: parsedUrl.hostname,
  port: parsedUrl.port,
  path: parsedUrl.path,
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Content-Length': Buffer.byteLength(postData)
  }
};

// Choose the appropriate request module based on protocol
const requestModule = config.n8nProtocol === 'https' ? https : http;

// Send the request
console.log(`Sending test command: "${command}"`);
console.log(`To: ${config.n8nProtocol}://${config.n8nHost}:${config.n8nPort}${config.webhookPath}`);

const req = requestModule.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  
  let responseData = '';
  res.on('data', (chunk) => {
    responseData += chunk;
  });
  
  res.on('end', () => {
    console.log('Response received:');
    try {
      const parsedResponse = JSON.parse(responseData);
      console.log(JSON.stringify(parsedResponse, null, 2));
    } catch (e) {
      console.log(responseData);
    }
    console.log('\nNote: The actual response will be sent to your WhatsApp number by Twilio.');
  });
});

req.on('error', (e) => {
  console.error(`Error: ${e.message}`);
});

// Write data to request body
req.write(postData);
req.end();