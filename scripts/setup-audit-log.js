#!/usr/bin/env node

/**
 * Setup Audit Log Script
 * Creates a Google Sheets spreadsheet for audit logging of all WhatsApp Drive Assistant operations
 */

const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function setupAuditLog() {
  console.log('📊 WhatsApp-Driven Google Drive Assistant - Audit Log Setup\n');
  console.log('This script will create a Google Sheets spreadsheet for audit logging.\n');

  // Load environment variables
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    console.log('❌ .env file not found. Please run npm run setup first.');
    rl.close();
    return;
  }

  // Parse .env file
  const envContent = fs.readFileSync(envPath, 'utf8');
  const envVars = {};
  envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) {
      envVars[key.trim()] = value.trim();
    }
  });

  // Check required credentials
  const requiredVars = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'];
  const missingVars = requiredVars.filter(varName => !envVars[varName]);
  
  if (missingVars.length > 0) {
    console.log('❌ Missing required environment variables:', missingVars.join(', '));
    console.log('Please run npm run setup first to configure credentials.');
    rl.close();
    return;
  }

  console.log('✅ Found Google credentials in .env file\n');

  // Initialize Google Sheets API
  const oauth2Client = new google.auth.OAuth2(
    envVars.GOOGLE_CLIENT_ID,
    envVars.GOOGLE_CLIENT_SECRET,
    'http://localhost:5678/oauth/callback'
  );

  const sheets = google.sheets({ version: 'v4', auth: oauth2Client });

  try {
    // Create new spreadsheet
    console.log('📄 Creating audit log spreadsheet...');
    
    const spreadsheet = await sheets.spreadsheets.create({
      requestBody: {
        properties: {
          title: 'WhatsApp Drive Assistant - Audit Log',
          locale: 'en_US',
          timeZone: 'UTC'
        },
        sheets: [
          {
            properties: {
              title: 'Operations Log',
              gridProperties: {
                rowCount: 1000,
                columnCount: 8
              }
            }
          }
        ]
      }
    });

    const spreadsheetId = spreadsheet.data.spreadsheetId;
    const spreadsheetUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;

    console.log('✅ Spreadsheet created successfully!');
    console.log('📊 Spreadsheet ID:', spreadsheetId);
    console.log('🔗 Spreadsheet URL:', spreadsheetUrl);

    // Set up headers
    console.log('\n📋 Setting up headers...');
    
    const headers = [
      'Timestamp',
      'Operation',
      'Original Command',
      'Success',
      'Result',
      'User Phone',
      'File Path',
      'Additional Data'
    ];

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: 'A1:H1',
      valueInputOption: 'RAW',
      requestBody: {
        values: [headers]
      }
    });

    // Format headers
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [
          {
            repeatCell: {
              range: {
                sheetId: 0,
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: 8
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: {
                    red: 0.2,
                    green: 0.6,
                    blue: 0.9
                  },
                  textFormat: {
                    bold: true,
                    foregroundColor: {
                      red: 1,
                      green: 1,
                      blue: 1
                    }
                  }
                }
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat)'
            }
          },
          {
            updateSheetProperties: {
              properties: {
                sheetId: 0,
                gridProperties: {
                  frozenRowCount: 1
                }
              },
              fields: 'gridProperties.frozenRowCount'
            }
          }
        ]
      }
    });

    console.log('✅ Headers formatted successfully');

    // Update .env file with spreadsheet ID
    const newEnvContent = envContent.replace(
      /GOOGLE_SHEETS_AUDIT_LOG_ID=.*/,
      `GOOGLE_SHEETS_AUDIT_LOG_ID=${spreadsheetId}`
    );

    if (!envContent.includes('GOOGLE_SHEETS_AUDIT_LOG_ID=')) {
      // Add the line if it doesn't exist
      const lines = newEnvContent.split('\n');
      const insertIndex = lines.findIndex(line => line.includes('OPENAI_API_KEY='));
      if (insertIndex !== -1) {
        lines.splice(insertIndex + 1, 0, `GOOGLE_SHEETS_AUDIT_LOG_ID=${spreadsheetId}`);
      }
      fs.writeFileSync(envPath, lines.join('\n'));
    } else {
      fs.writeFileSync(envPath, newEnvContent);
    }

    console.log('\n✅ Audit log setup completed!');
    console.log('\n📋 What was created:');
    console.log('- Google Sheets spreadsheet for audit logging');
    console.log('- Formatted headers with styling');
    console.log('- Updated .env file with spreadsheet ID');
    console.log('\n📊 The spreadsheet will automatically log:');
    console.log('- All WhatsApp commands received');
    console.log('- Operation results and success/failure status');
    console.log('- User phone numbers and timestamps');
    console.log('- File paths and additional operation data');
    console.log('\n🔗 View your audit log at:', spreadsheetUrl);

  } catch (error) {
    console.error('❌ Error setting up audit log:', error.message);
    
    if (error.code === 403) {
      console.log('\n💡 To fix this error:');
      console.log('1. Enable Google Sheets API in your Google Cloud Console');
      console.log('2. Make sure your OAuth2 credentials have the correct scopes');
      console.log('3. Run the OAuth2 flow to get proper authorization');
    }
  }

  rl.close();
}

// Handle errors
process.on('SIGINT', () => {
  console.log('\n\n❌ Setup cancelled by user');
  rl.close();
  process.exit(0);
});

setupAuditLog().catch((error) => {
  console.error('❌ Error during setup:', error);
  rl.close();
  process.exit(1);
}); 