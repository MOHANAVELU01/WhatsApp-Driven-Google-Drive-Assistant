/**
 * Setup Audit Log Spreadsheet for WhatsApp-Driven Google Drive Assistant
 * 
 * This script creates and configures a Google Spreadsheet for audit logging.
 * It sets up the necessary headers and formatting for tracking WhatsApp commands.
 * 
 * Usage: node setup-audit-log.js
 * 
 * Prerequisites:
 * - Google API credentials with access to Google Sheets API
 * - .env file with GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
 */

const fs = require('fs');
const readline = require('readline');
const { google } = require('googleapis');
require('dotenv').config();

// OAuth2 configuration
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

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
  console.log('\n=== WhatsApp-Driven Google Drive Assistant - Audit Log Setup ===\n');
  
  // Step 1: Authenticate with Google
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/spreadsheets']
  });
  
  console.log('Please visit this URL to authorize the application:');
  console.log(authUrl);
  
  const code = await prompt('\nEnter the authorization code: ');
  
  try {
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);
    console.log('\nAuthentication successful!\n');
  } catch (error) {
    console.error('Error authenticating:', error);
    rl.close();
    return;
  }
  
  // Step 2: Create a new spreadsheet
  const sheets = google.sheets({ version: 'v4', auth: oauth2Client });
  
  try {
    const spreadsheet = await sheets.spreadsheets.create({
      resource: {
        properties: {
          title: 'WhatsApp Drive Assistant - Audit Log'
        },
        sheets: [
          {
            properties: {
              title: 'Command Log',
              gridProperties: {
                rowCount: 1000,
                columnCount: 5
              }
            }
          }
        ]
      }
    });
    
    const spreadsheetId = spreadsheet.data.spreadsheetId;
    console.log(`Spreadsheet created with ID: ${spreadsheetId}`);
    
    // Step 3: Set up headers and formatting
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: 'Command Log!A1:E1',
      valueInputOption: 'RAW',
      resource: {
        values: [['Timestamp', 'From Number', 'Command', 'Path', 'Response']]
      }
    });
    
    // Format headers (bold, background color)
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      resource: {
        requests: [
          {
            repeatCell: {
              range: {
                sheetId: 0,
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: 5
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: {
                    red: 0.2,
                    green: 0.2,
                    blue: 0.2
                  },
                  textFormat: {
                    bold: true,
                    foregroundColor: {
                      red: 1.0,
                      green: 1.0,
                      blue: 1.0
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
    
    // Step 4: Update .env file with spreadsheet ID
    const envContent = fs.readFileSync('.env', 'utf8');
    const updatedEnvContent = envContent.replace(
      /LOG_SPREADSHEET_ID=.*/,
      `LOG_SPREADSHEET_ID=${spreadsheetId}`
    );
    
    fs.writeFileSync('.env', updatedEnvContent);
    
    console.log('\nAudit log spreadsheet has been set up successfully!');
    console.log(`Spreadsheet ID: ${spreadsheetId}`);
    console.log('The spreadsheet ID has been added to your .env file.');
    console.log('\nYou can access your spreadsheet at:');
    console.log(`https://docs.google.com/spreadsheets/d/${spreadsheetId}`);
  } catch (error) {
    console.error('Error setting up spreadsheet:', error);
  }
  
  rl.close();
}

// Run the main function
main().catch(console.error);