/**
 * Helper script to set up credentials for WhatsApp-Driven Google Drive Assistant
 * 
 * This script helps you set up the necessary credentials for the project:
 * 1. Google Drive API credentials
 * 2. Twilio API credentials
 * 3. OpenAI API key
 * 
 * Usage: node setup-credentials.js
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Configuration template
const configTemplate = {
  n8n: {
    port: 5678,
    protocol: 'http',
    host: 'localhost'
  },
  twilio: {
    accountSid: '',
    authToken: '',
    whatsappNumber: ''
  },
  google: {
    clientId: '',
    clientSecret: '',
    redirectUri: ''
  },
  openai: {
    apiKey: ''
  },
  security: {
    deleteConfirmationKeyword: 'CONFIRM'
  },
  logging: {
    spreadsheetId: ''
  }
};

// Function to prompt for input
function prompt(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// Main function
async function main() {
  console.log('\n=== WhatsApp-Driven Google Drive Assistant Setup ===\n');
  console.log('This script will help you set up the necessary credentials for the project.\n');
  
  // Google Drive API credentials
  console.log('\n=== Google Drive API Credentials ===');
  console.log('Please visit https://console.cloud.google.com/ to create a project and enable the Google Drive API.');
  console.log('Then create OAuth 2.0 credentials and enter them below:\n');
  
  configTemplate.google.clientId = await prompt('Google Client ID: ');
  configTemplate.google.clientSecret = await prompt('Google Client Secret: ');
  configTemplate.google.redirectUri = await prompt('Redirect URI (default: http://localhost:5678/oauth/callback): ') || 'http://localhost:5678/oauth/callback';
  
  // Twilio API credentials
  console.log('\n=== Twilio API Credentials ===');
  console.log('Please visit https://www.twilio.com/ to create an account and set up a WhatsApp Sandbox.');
  console.log('Then enter your credentials below:\n');
  
  configTemplate.twilio.accountSid = await prompt('Twilio Account SID: ');
  configTemplate.twilio.authToken = await prompt('Twilio Auth Token: ');
  configTemplate.twilio.whatsappNumber = await prompt('Twilio WhatsApp Number (format: whatsapp:+1234567890): ');
  
  // OpenAI API key
  console.log('\n=== OpenAI API Key ===');
  console.log('Please visit https://platform.openai.com/ to create an account and get an API key.');
  console.log('Then enter your API key below:\n');
  
  configTemplate.openai.apiKey = await prompt('OpenAI API Key: ');
  
  // Logging spreadsheet
  console.log('\n=== Logging Spreadsheet ===');
  console.log('Please create a Google Spreadsheet for logging and share it with your service account.');
  console.log('Then enter the spreadsheet ID below:\n');
  
  configTemplate.logging.spreadsheetId = await prompt('Google Spreadsheet ID (optional): ');
  
  // Generate .env file
  const envContent = `# n8n Configuration
N8N_PORT=${configTemplate.n8n.port}
N8N_PROTOCOL=${configTemplate.n8n.protocol}
N8N_HOST=${configTemplate.n8n.host}

# Twilio Configuration (WhatsApp)
TWILIO_ACCOUNT_SID=${configTemplate.twilio.accountSid}
TWILIO_AUTH_TOKEN=${configTemplate.twilio.authToken}
TWILIO_WHATSAPP_NUMBER=${configTemplate.twilio.whatsappNumber}

# Google Drive Configuration
GOOGLE_CLIENT_ID=${configTemplate.google.clientId}
GOOGLE_CLIENT_SECRET=${configTemplate.google.clientSecret}
GOOGLE_REDIRECT_URI=${configTemplate.google.redirectUri}

# OpenAI Configuration (for document summarization)
OPENAI_API_KEY=${configTemplate.openai.apiKey}

# Security Configuration
DELETE_CONFIRMATION_KEYWORD=${configTemplate.security.deleteConfirmationKeyword}

# Logging Configuration
LOG_SPREADSHEET_ID=${configTemplate.logging.spreadsheetId}
`;
  
  fs.writeFileSync(path.join(__dirname, '.env'), envContent);
  
  console.log('\n=== Setup Complete ===');
  console.log('Credentials have been saved to .env file.');
  console.log('\nNext steps:');
  console.log('1. Start n8n using Docker: docker-compose up -d');
  console.log('2. Import the workflow.json file into n8n');
  console.log('3. Configure the credentials in n8n');
  console.log('4. Set up the Twilio webhook to point to your n8n instance');
  
  rl.close();
}

// Run the main function
main().catch(console.error);