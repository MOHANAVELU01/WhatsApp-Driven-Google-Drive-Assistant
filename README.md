# WhatsApp-Driven Google Drive Assistant

A powerful n8n workflow that enables Google Drive operations through WhatsApp messages. This project allows users to manage their Google Drive files using simple text commands sent via WhatsApp.

## 🚀 Features

- **WhatsApp Integration**: Use Twilio Sandbox for WhatsApp messaging
- **Google Drive Operations**: List, delete, move, and summarize files
- **AI-Powered Summaries**: OpenAI GPT-4 integration for document summarization
- **Audit Logging**: Complete operation tracking for safety
- **Security Features**: OAuth2 authentication and confirmation safeguards

## 📋 Supported Commands

| Command | Description | Example |
|---------|-------------|---------|
| `LIST /path` | List files in specified folder | `LIST /ProjectX` |
| `DELETE /path/file` | Delete specific file | `DELETE /ProjectX/report.pdf` |
| `MOVE /source /destination` | Move file between folders | `MOVE /ProjectX/report.pdf /Archive` |
| `SUMMARY /path` | Generate AI summary of documents | `SUMMARY /ProjectX` |

## 🛠️ Prerequisites

- Docker and Docker Compose
- Twilio Account (for WhatsApp Sandbox)
- Google Cloud Project with Drive API enabled
- OpenAI API Key
- n8n instance

## 📦 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd WhatsApp-Driven-Google-Drive-Assistant
```

### 2. Environment Setup
```bash
cp .env.example .env
```

Edit `.env` file with your credentials:
```env
# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_whatsapp_number

# Google Drive Configuration
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5678/callback

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key

# n8n Configuration
N8N_BASIC_AUTH_ACTIVE=true
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=your_secure_password
```

### 3. Start n8n with Docker
```bash
docker-compose up -d
```

### 4. Import Workflow
1. Open n8n at `http://localhost:5678`
2. Import the `workflow.json` file
3. Configure the webhook URL and credentials

### 5. Configure Twilio Webhook
Set your n8n webhook URL in Twilio WhatsApp Sandbox settings.

## 🔧 Configuration

### Twilio WhatsApp Setup
1. Go to [Twilio Console](https://console.twilio.com/)
2. Navigate to Messaging > Try it out > Send a WhatsApp message
3. Follow the instructions to join your sandbox
4. Configure webhook URL to point to your n8n instance

### Google Drive API Setup
1. Create a Google Cloud Project
2. Enable Google Drive API
3. Create OAuth 2.0 credentials
4. Add authorized redirect URIs
5. Download credentials and update environment variables

### OpenAI API Setup
1. Sign up at [OpenAI](https://platform.openai.com/)
2. Generate an API key
3. Add to environment variables

## 📱 Usage

### Basic Commands
```
LIST /MyDocuments
DELETE /MyDocuments/old_file.pdf
MOVE /MyDocuments/file.pdf /Archive
SUMMARY /MyDocuments
```

### Safety Features
- Confirmation required for deletions: `DELETE /path/file CONFIRM`
- Audit logging of all operations
- File type validation for summaries

## 🏗️ Architecture

```
WhatsApp → Twilio → n8n Webhook → Command Parser → Google Drive API → OpenAI API → Response
```

### Workflow Components
1. **Webhook Trigger**: Receives WhatsApp messages
2. **Command Parser**: Extracts and validates commands
3. **Authentication**: OAuth2 flow for Google Drive
4. **Operation Nodes**: Execute Drive operations
5. **AI Integration**: OpenAI for document summarization
6. **Response Handler**: Sends results back to WhatsApp
7. **Audit Logger**: Records all operations

## 🔒 Security Considerations

- OAuth2 authentication for Google Drive
- Environment variable protection
- Input validation and sanitization
- Rate limiting on API calls
- Audit trail for all operations

## 🐛 Troubleshooting

### Common Issues
1. **Webhook not receiving messages**: Check Twilio webhook URL configuration
2. **Google Drive authentication**: Verify OAuth2 credentials and redirect URI
3. **OpenAI API errors**: Check API key and quota limits
4. **Docker issues**: Ensure ports 5678 and 5679 are available

### Logs
Check n8n logs:
```bash
docker-compose logs n8n
```

## 📊 Audit and Monitoring

All operations are logged to:
- n8n execution history
- Google Sheets audit log (optional)
- Console logs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For issues and questions:
1. Check the troubleshooting section
2. Review n8n documentation
3. Open an issue on GitHub

## 🎥 Demo

Watch the demo video showing WhatsApp conversations triggering Google Drive actions.

---

**Note**: This is a proof-of-concept project. Use with caution in production environments and ensure proper security measures are in place.