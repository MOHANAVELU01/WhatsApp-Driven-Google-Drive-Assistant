/**
 * Natural Language Command Parser for WhatsApp-Driven Google Drive Assistant
 * 
 * This script provides a simple Express server that can parse natural language commands
 * and convert them to structured commands that the n8n workflow can understand.
 * 
 * It uses OpenAI's GPT model to interpret natural language and extract the intended command.
 * 
 * Usage:
 * 1. Install dependencies: npm install express dotenv openai
 * 2. Start the server: node natural-language-parser.js
 * 3. Send POST requests to /parse with the message in the 'text' field
 */

const express = require('express');
const { OpenAI } = require('openai');
require('dotenv').config();

const app = express();
const port = process.env.NLP_PORT || 3001;

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Middleware to parse JSON bodies
app.use(express.json());

// Endpoint to parse natural language commands
app.post('/parse', async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'No text provided' });
    }
    
    // Define the system prompt for command parsing
    const systemPrompt = `You are a command parser for a WhatsApp-Driven Google Drive Assistant.
    Your task is to convert natural language requests into structured commands.
    
    Available commands:
    - LIST /FolderPath - Lists all files in the specified folder
    - DELETE /FolderPath/filename.ext CONFIRM - Deletes the specified file (requires CONFIRM keyword)
    - MOVE /SourcePath/filename.ext /DestinationPath - Moves a file to a new location
    - SUMMARY /FolderPath - Generates AI summaries of all documents in the folder
    - HELP - Shows available commands and syntax
    
    Examples:
    - "Show me what's in my Documents folder" -> "LIST /Documents"
    - "Delete the report.pdf file in my Projects folder" -> "DELETE /Projects/report.pdf"
    - "Move presentation.pptx from Downloads to Meeting folder" -> "MOVE /Downloads/presentation.pptx /Meeting"
    - "Summarize the contents of my Research folder" -> "SUMMARY /Research"
    - "What commands can I use?" -> "HELP"
    
    Return ONLY the structured command without any additional text or explanation.`;
    
    // Call OpenAI API to parse the command
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text }
      ],
      temperature: 0.3,
      max_tokens: 100
    });
    
    // Extract the parsed command
    const parsedCommand = completion.choices[0].message.content.trim();
    
    // Return the parsed command
    return res.json({ command: parsedCommand });
  } catch (error) {
    console.error('Error parsing command:', error);
    return res.status(500).json({ error: 'Failed to parse command' });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Natural language parser service running on port ${port}`);
});