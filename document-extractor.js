/**
 * Document Content Extractor Middleware
 * 
 * This script provides a simple Express server that can extract text content from
 * various document formats (PDF, DOCX, TXT) and return it as plain text.
 * 
 * It can be used as a middleware service for the n8n workflow when the built-in
 * document processing capabilities are not sufficient.
 * 
 * Usage:
 * 1. Install dependencies: npm install express multer pdf-parse mammoth
 * 2. Start the server: node document-extractor.js
 * 3. Send POST requests to /extract with the file attached as 'document'
 */

const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

const app = express();
const port = process.env.PORT || 3000;

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

// Endpoint to extract text from documents
app.post('/extract', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const mimeType = req.file.mimetype;
    let text = '';

    // Extract text based on file type
    if (mimeType === 'application/pdf') {
      // PDF extraction
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      text = pdfData.text;
    } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      // DOCX extraction
      const result = await mammoth.extractRawText({ path: filePath });
      text = result.value;
    } else if (mimeType === 'text/plain') {
      // TXT extraction
      text = fs.readFileSync(filePath, 'utf8');
    } else {
      // Clean up the uploaded file
      fs.unlinkSync(filePath);
      return res.status(400).json({ error: 'Unsupported file type' });
    }

    // Clean up the uploaded file
    fs.unlinkSync(filePath);

    // Return the extracted text
    return res.json({ text });
  } catch (error) {
    console.error('Error extracting text:', error);
    return res.status(500).json({ error: 'Failed to extract text from document' });
  }
});

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Start the server
app.listen(port, () => {
  console.log(`Document extractor service running on port ${port}`);
});