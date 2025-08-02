#!/usr/bin/env node

/**
 * Test Commands Script
 * Allows testing of the WhatsApp-Driven Google Drive Assistant commands without using WhatsApp
 */

const axios = require('axios');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

// Configuration
const N8N_BASE_URL = process.env.N8N_BASE_URL || 'http://localhost:5678';
const WEBHOOK_PATH = '/webhook/whatsapp-webhook';

// Sample test commands
const SAMPLE_COMMANDS = [
  'HELP',
  'LIST /MyDocuments',
  'DELETE /MyDocuments/test.pdf CONFIRM',
  'MOVE /MyDocuments/file.pdf /Archive',
  'SUMMARY /MyDocuments'
];

async function testCommand(command, fromNumber = 'whatsapp:+1234567890') {
  try {
    console.log(`\n🧪 Testing command: "${command}"`);
    console.log('=' .repeat(50));

    const payload = {
      From: fromNumber,
      Body: command,
      MessageSid: `test_${Date.now()}`,
      timestamp: new Date().toISOString()
    };

    const response = await axios.post(`${N8N_BASE_URL}${WEBHOOK_PATH}`, payload, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30 seconds timeout
    });

    console.log('✅ Request successful');
    console.log('📤 Sent payload:', JSON.stringify(payload, null, 2));
    console.log('📥 Response:', JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.log('❌ Request failed');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Response:', error.response.data);
    } else {
      console.log('Error:', error.message);
    }
    return null;
  }
}

async function interactiveTest() {
  console.log('🧪 WhatsApp-Driven Google Drive Assistant - Command Tester\n');
  console.log('This tool allows you to test commands without using WhatsApp.\n');

  // Check if n8n is running
  try {
    await axios.get(N8N_BASE_URL, { timeout: 5000 });
    console.log('✅ n8n is running at', N8N_BASE_URL);
  } catch (error) {
    console.log('❌ n8n is not running at', N8N_BASE_URL);
    console.log('Please start n8n first: npm run start');
    rl.close();
    return;
  }

  console.log('\n📋 Available test commands:');
  SAMPLE_COMMANDS.forEach((cmd, index) => {
    console.log(`${index + 1}. ${cmd}`);
  });

  while (true) {
    console.log('\n' + '='.repeat(60));
    const choice = await question('\nChoose an option:\n1. Use sample command\n2. Enter custom command\n3. Test all sample commands\n4. Exit\n\nEnter choice (1-4): ');

    switch (choice) {
      case '1':
        const sampleIndex = await question(`Enter command number (1-${SAMPLE_COMMANDS.length}): `);
        const sampleCommand = SAMPLE_COMMANDS[parseInt(sampleIndex) - 1];
        if (sampleCommand) {
          await testCommand(sampleCommand);
        } else {
          console.log('❌ Invalid command number');
        }
        break;

      case '2':
        const customCommand = await question('Enter your command: ');
        if (customCommand.trim()) {
          await testCommand(customCommand.trim());
        } else {
          console.log('❌ Command cannot be empty');
        }
        break;

      case '3':
        console.log('\n🧪 Testing all sample commands...');
        for (const cmd of SAMPLE_COMMANDS) {
          await testCommand(cmd);
          await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between tests
        }
        console.log('\n✅ All sample commands tested');
        break;

      case '4':
        console.log('\n👋 Goodbye!');
        rl.close();
        return;

      default:
        console.log('❌ Invalid choice. Please enter 1-4.');
    }
  }
}

async function batchTest(commands) {
  console.log('🧪 Batch Testing Mode\n');
  console.log('Testing commands:', commands);

  const results = [];
  for (const command of commands) {
    const result = await testCommand(command);
    results.push({ command, result });
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second between tests
  }

  console.log('\n📊 Batch Test Results:');
  console.log('='.repeat(50));
  results.forEach(({ command, result }) => {
    const status = result ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} - ${command}`);
  });

  return results;
}

// Main execution
async function main() {
  const args = process.argv.slice(2);

  if (args.length > 0) {
    // Batch test mode
    await batchTest(args);
  } else {
    // Interactive mode
    await interactiveTest();
  }
}

// Handle errors
process.on('SIGINT', () => {
  console.log('\n\n❌ Testing cancelled by user');
  rl.close();
  process.exit(0);
});

main().catch((error) => {
  console.error('❌ Error during testing:', error);
  rl.close();
  process.exit(1);
}); 