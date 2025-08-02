#!/usr/bin/env node

/**
 * Setup Credentials Script
 * Guides users through setting up all necessary credentials for the WhatsApp-Driven Google Drive Assistant
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function setupCredentials() {
  console.log('🚀 WhatsApp-Driven Google Drive Assistant - Credentials Setup\n');
  console.log('This script will help you set up all necessary credentials.\n');

  const envPath = path.join(process.cwd(), '.env');
  let envContent = '';

  // Check if .env file exists
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
    console.log('📁 Found existing .env file. Will update with new values.\n');
  } else {
    console.log('📁 Creating new .env file...\n');
  }

  // n8n Configuration
  console.log('🔧 n8n Configuration');
  console.log('==================');
  
  const n8nPassword = await question('Enter n8n admin password (default: admin123): ') || 'admin123';
  const n8nEncryptionKey = await question('Enter 32-character encryption key (or press Enter for auto-generate): ') || 
    Math.random().toString(36).substring(2, 34);

  // Twilio Configuration
  console.log('\n📱 Twilio Configuration');
  console.log('======================');
  console.log('Get these from: https://console.twilio.com/');
  
  const twilioAccountSid = await question('Enter Twilio Account SID: ');
  const twilioAuthToken = await question('Enter Twilio Auth Token: ');
  const twilioPhoneNumber = await question('Enter Twilio WhatsApp number (default: whatsapp:+14155238886): ') || 'whatsapp:+14155238886';

  // Google Drive Configuration
  console.log('\n📁 Google Drive Configuration');
  console.log('============================');
  console.log('Get these from: https://console.cloud.google.com/');
  console.log('1. Create a new project');
  console.log('2. Enable Google Drive API');
  console.log('3. Create OAuth 2.0 credentials');
  console.log('4. Add authorized redirect URIs: http://localhost:5678/oauth/callback');
  
  const googleClientId = await question('Enter Google Client ID: ');
  const googleClientSecret = await question('Enter Google Client Secret: ');

  // OpenAI Configuration
  console.log('\n🤖 OpenAI Configuration');
  console.log('======================');
  console.log('Get this from: https://platform.openai.com/api-keys');
  
  const openaiApiKey = await question('Enter OpenAI API Key: ');

  // Optional configurations
  console.log('\n⚙️ Optional Configurations');
  console.log('==========================');
  
  const allowedNumbers = await question('Enter allowed WhatsApp numbers (comma-separated, optional): ');
  const maxFileSize = await question('Enter max file size for AI summarization in MB (default: 10): ') || '10';
  const rateLimit = await question('Enter rate limit per minute (default: 30): ') || '30';

  // Build .env content
  const newEnvContent = `# =============================================================================
# WhatsApp-Driven Google Drive Assistant - Environment Variables
# =============================================================================

# =============================================================================
# n8n Configuration
# =============================================================================
N8N_BASIC_AUTH_ACTIVE=true
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=${n8nPassword}
N8N_ENCRYPTION_KEY=${n8nEncryptionKey}
N8N_HOST=localhost
N8N_PORT=5678
N8N_PROTOCOL=http

# =============================================================================
# Twilio Configuration (WhatsApp Integration)
# =============================================================================
TWILIO_ACCOUNT_SID=${twilioAccountSid}
TWILIO_AUTH_TOKEN=${twilioAuthToken}
TWILIO_PHONE_NUMBER=${twilioPhoneNumber}

# =============================================================================
# Google Drive API Configuration
# =============================================================================
GOOGLE_CLIENT_ID=${googleClientId}
GOOGLE_CLIENT_SECRET=${googleClientSecret}
GOOGLE_REDIRECT_URI=http://localhost:5678/oauth/callback

# =============================================================================
# OpenAI Configuration (AI Summarization)
# =============================================================================
OPENAI_API_KEY=${openaiApiKey}

# =============================================================================
# Optional: Security Settings
# =============================================================================
ALLOWED_WHATSAPP_NUMBERS=${allowedNumbers}
MAX_FILE_SIZE_MB=${maxFileSize}
RATE_LIMIT_PER_MINUTE=${rateLimit}

# =============================================================================
# Optional: Advanced n8n Settings
# =============================================================================
N8N_LOG_LEVEL=info
N8N_DIAGNOSTICS_ENABLED=false
N8N_METRICS=false
WEBHOOK_URL=http://localhost:5678/
GENERIC_TIMEZONE=UTC
`;

  // Write .env file
  fs.writeFileSync(envPath, newEnvContent);

  console.log('\n✅ Credentials setup completed!');
  console.log('\n📋 Next Steps:');
  console.log('1. Review the .env file to ensure all values are correct');
  console.log('2. Run: npm run start (to start n8n with Docker)');
  console.log('3. Open http://localhost:5678 in your browser');
  console.log('4. Import the workflow.json file');
  console.log('5. Configure credentials in n8n');
  console.log('6. Set up Twilio webhook URL');
  console.log('\n📚 For detailed instructions, see README.md');

  rl.close();
}

// Handle errors
process.on('SIGINT', () => {
  console.log('\n\n❌ Setup cancelled by user');
  rl.close();
  process.exit(0);
});

setupCredentials().catch((error) => {
  console.error('❌ Error during setup:', error);
  rl.close();
  process.exit(1);
}); 