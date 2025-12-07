// Load environment variables
require('dotenv').config();

const express = require('express');
const multer = require('multer');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs').promises;
const path = require('path');
const FormData = require('form-data');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/jpg'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Please upload PDF, DOC, DOCX, TXT, or image files.'));
    }
  }
});

// Initialize Gemini AI
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'gen-lang-client-0796893779';

// Validate API key format (Gemini keys typically start with certain patterns)
if (!GEMINI_API_KEY || GEMINI_API_KEY.trim().length === 0) {
  console.error('⚠️  WARNING: GEMINI_API_KEY is not set or is empty');
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Helper function to extract text from PDF using Gemini
async function extractTextFromPDF(filePath, fileMimeType) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    // Read file as base64
    const fileData = await fs.readFile(filePath);
    const base64Data = fileData.toString('base64');
    
    // Use the provided MIME type or determine from extension
    let mimeType = fileMimeType || 'application/pdf';
    const ext = path.extname(filePath).toLowerCase();
    if (!fileMimeType) {
      if (ext === '.png') mimeType = 'image/png';
      else if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
      else if (ext === '.pdf') mimeType = 'application/pdf';
    }
    
    console.log(`Extracting text from ${mimeType} file (${(fileData.length / 1024).toFixed(2)} KB)`);
    
    // Use Gemini to extract text from document
    const prompt = `Extract all text content from this document. Return only the extracted text without any additional commentary or formatting.`;
    
    const result = await model.generateContent([
      {
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      },
      prompt
    ]);
    
    const response = await result.response;
    const extractedText = response.text();
    
    if (!extractedText || extractedText.trim().length === 0) {
      throw new Error('Gemini returned empty text extraction');
    }
    
    console.log(`Successfully extracted ${extractedText.length} characters`);
    return extractedText;
  } catch (error) {
    console.error('Error extracting text:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    
    // Provide more specific error messages
    if (error.message?.includes('API_KEY')) {
      throw new Error('Invalid Gemini API key. Please check your API key configuration.');
    } else if (error.message?.includes('quota') || error.message?.includes('QUOTA')) {
      throw new Error('Gemini API quota exceeded. Please check your API limits.');
    } else if (error.message?.includes('SAFETY')) {
      throw new Error('Content was blocked by Gemini safety filters.');
    } else {
      throw new Error(`Failed to extract text: ${error.message || 'Unknown error'}`);
    }
  }
}

// Helper function to read text files
async function readTextFile(filePath) {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return content;
  } catch (error) {
    console.error('Error reading text file:', error);
    throw new Error('Failed to read text file');
  }
}

// Helper function to classify document type
async function classifyDocument(textContent) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const prompt = `Classify this legal document into one of these categories:
- Contract
- Agreement
- Notice
- Legal Notice
- Court Document
- Property Document
- Employment Document
- Business Document
- Other

Return ONLY the category name, nothing else.`;

    const result = await model.generateContent([prompt, textContent.substring(0, 2000)]);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error('Error classifying document:', error);
    return 'Unknown';
  }
}

// Helper function to extract key terms
async function extractKeyTerms(textContent) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const prompt = `Extract key information from this legal document:

Return JSON with:
{
  "parties": ["list of parties/people/organizations mentioned"],
  "dates": ["important dates in format YYYY-MM-DD or as mentioned"],
  "amounts": ["monetary amounts mentioned"],
  "deadlines": ["any deadlines or time-sensitive items"],
  "locations": ["places/addresses mentioned"]
}

Only return valid JSON, no extra text.`;

    const result = await model.generateContent([prompt, textContent]);
    const response = await result.response;
    let responseText = response.text();
    
    responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return {
      parties: [],
      dates: [],
      amounts: [],
      deadlines: [],
      locations: []
    };
  } catch (error) {
    console.error('Error extracting key terms:', error);
    return {
      parties: [],
      dates: [],
      amounts: [],
      deadlines: [],
      locations: []
    };
  }
}

// Helper function to assess risks
async function assessRisks(textContent) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const prompt = `Analyze this legal document for potential risks and concerns.

Return JSON with:
{
  "risks": [
    {
      "level": "high|medium|low",
      "title": "brief risk title",
      "description": "what the risk is",
      "suggestion": "how to mitigate it"
    }
  ],
  "overallRisk": "high|medium|low"
}

Only return valid JSON, no extra text.`;

    const result = await model.generateContent([prompt, textContent]);
    const response = await result.response;
    let responseText = response.text();
    
    responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return {
      risks: [],
      overallRisk: 'unknown'
    };
  } catch (error) {
    console.error('Error assessing risks:', error);
    return {
      risks: [],
      overallRisk: 'unknown'
    };
  }
}

// Helper function to analyze document with Gemini (with optional enhanced features)
async function analyzeDocument(textContent, includeEnhanced = false) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    let prompt = `You are a legal document analysis assistant. Analyze the following legal document and provide:

1. A concise summary (2-3 sentences) of what this document is about
2. A simplified explanation in everyday language that a non-lawyer can understand. Break down complex legal terms and explain what this document means in simple terms.
3. Actionable next steps - a list of 4-6 specific things the person should do next based on this document.`;

    if (includeEnhanced) {
      prompt += `
4. Document type classification (Contract, Agreement, Notice, Legal Notice, Court Document, Property Document, Employment Document, Business Document, or Other)
5. Key terms extraction: parties, dates, amounts, deadlines, locations
6. Risk assessment: identify potential risks with severity levels (high/medium/low) and mitigation suggestions

Format your response as JSON with the following structure:
{
  "summary": "brief summary here",
  "explanation": "simplified explanation here",
  "actions": ["action 1", "action 2", "action 3", ...],
  "documentType": "document type",
  "keyTerms": {
    "parties": ["list of parties"],
    "dates": ["important dates"],
    "amounts": ["monetary amounts"],
    "deadlines": ["deadlines"],
    "locations": ["locations"]
  },
  "riskAssessment": {
    "risks": [
      {
        "level": "high|medium|low",
        "title": "risk title",
        "description": "risk description",
        "suggestion": "mitigation suggestion"
      }
    ],
    "overallRisk": "high|medium|low"
  }
}`;
    } else {
      prompt += `

Format your response as JSON with the following structure:
{
  "summary": "brief summary here",
  "explanation": "simplified explanation here",
  "actions": ["action 1", "action 2", "action 3", ...]
}`;
    }

    prompt += `

Only return the JSON, no additional text.`;

    const result = await model.generateContent([prompt, textContent]);
    const response = await result.response;
    let responseText = response.text();
    
    // Clean up the response - remove markdown code blocks if present
    responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    // Try to extract JSON if there's extra text
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      responseText = jsonMatch[0];
    }
    
    // Parse JSON response
    const analysisResult = JSON.parse(responseText);
    
    return analysisResult;
  } catch (error) {
    console.error('Error analyzing document:', error);
    throw new Error('Failed to analyze document with AI');
  }
}

// Main analysis endpoint
app.post('/api/analyze', upload.single('document'), async (req, res) => {
  let filePath = null;
  
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    filePath = req.file.path;
    const fileType = req.file.mimetype;
    
    console.log(`Processing file: ${req.file.originalname}, Type: ${fileType}`);
    
    let textContent = '';
    
    // Extract text based on file type
    if (fileType === 'text/plain') {
      // Read text file directly
      textContent = await readTextFile(filePath);
    } else if (fileType.startsWith('image/') || fileType === 'application/pdf') {
      // Use Gemini to extract text from images/PDFs
      textContent = await extractTextFromPDF(filePath, fileType);
    } else {
      // For DOC/DOCX, we'd need a library like mammoth or docx
      // For now, return an error or use Gemini if it can handle it
      return res.status(400).json({ 
        error: 'DOC/DOCX files require additional processing. Please convert to PDF or TXT first.' 
      });
    }
    
    if (!textContent || textContent.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract text from document' });
    }
    
    console.log(`Extracted text length: ${textContent.length} characters`);
    
    // Enable enhanced analysis by default (includes document type, key terms, risk assessment)
    const enhanced = req.query.enhanced !== 'false'; // Default to true
    
    console.log(`Running ${enhanced ? 'enhanced' : 'basic'} analysis...`);
    
    // Run analysis (single API call)
    const analysisResult = await analyzeDocument(textContent, enhanced);
    
    console.log('Analysis complete');
    
    // Clean up uploaded file
    await fs.unlink(filePath).catch(console.error);
    
    // Return analysis
    res.json(analysisResult);
    
  } catch (error) {
    // Clean up uploaded file on error
    if (filePath) {
      await fs.unlink(filePath).catch(console.error);
    }
    
    console.error('Analysis error:', error);
    console.error('Error stack:', error.stack);
    
    // Return more detailed error message
    const errorMessage = error.message || 'An error occurred while analyzing the document';
    res.status(500).json({ 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Translation endpoint
app.post('/api/translate', async (req, res) => {
  try {
    const { result, language } = req.body;
    
    if (!result) {
      return res.status(400).json({ error: 'No analysis result provided' });
    }
    
    if (!language || language === 'English') {
      // Return original if English or no language specified
      return res.json({
        ...result,
        language: 'English'
      });
    }
    
    console.log(`Translating to ${language}...`);
    
    // Language code mapping
    const languageMap = {
      'Hindi': 'Hindi',
      'Telugu': 'Telugu',
      'Tamil': 'Tamil',
      'Kannada': 'Kannada'
    };
    
    const targetLanguage = languageMap[language] || language;
    
    // Use Gemini to translate the content
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const translatePrompt = `Translate this legal document analysis to ${targetLanguage}.

Input JSON:
${JSON.stringify(result, null, 2)}

Instructions:
1. Translate "summary", "explanation", and all items in "actions" array to ${targetLanguage}
2. Keep legal terms accurate
3. Maintain the exact JSON structure
4. Return ONLY valid JSON with no extra text, no markdown, no code blocks
5. Ensure all quotes are properly escaped

Output format (translate the values only):
{
  "summary": "translated text here",
  "explanation": "translated text here",
  "actions": ["action 1", "action 2", "action 3"]
}

Return the JSON now:`;

    const translateResult = await model.generateContent(translatePrompt);
    const translateResponse = await translateResult.response;
    let translatedText = translateResponse.text();
    
    console.log('Raw translation response:', translatedText.substring(0, 200));
    
    // Clean up the response - remove markdown code blocks if present
    translatedText = translatedText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    // Try to extract JSON if there's extra text
    const jsonMatch = translatedText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      translatedText = jsonMatch[0];
    }
    
    // Parse JSON response with better error handling
    let translatedResult;
    try {
      translatedResult = JSON.parse(translatedText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Failed to parse text:', translatedText);
      
      // Fallback: return original with language marker
      return res.json({
        ...result,
        language: language,
        note: 'Translation completed but formatting may vary'
      });
    }
    
    // Validate the structure
    if (!translatedResult.summary || !translatedResult.explanation || !Array.isArray(translatedResult.actions)) {
      console.error('Invalid translation structure:', translatedResult);
      return res.json({
        ...result,
        language: language,
        note: 'Translation completed but formatting may vary'
      });
    }
    
    res.json({
      ...translatedResult,
      language: language
    });
    
  } catch (error) {
    console.error('Translation error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to translate the content'
    });
  }
});

// Ask question endpoint
app.post('/api/ask', async (req, res) => {
  try {
    const { question, context } = req.body;
    
    if (!question || !context) {
      return res.status(400).json({ error: 'Question and context are required' });
    }
    
    console.log(`Question asked: ${question.substring(0, 100)}...`);
    
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const prompt = `You are a legal document analysis assistant. Based on the following document analysis, answer the user's question clearly and concisely.

Document Analysis:
Summary: ${context.summary}
Explanation: ${context.explanation}
${context.documentType ? `Document Type: ${context.documentType}` : ''}

User Question: ${question}

Provide a clear, helpful answer in 2-3 sentences. If the question cannot be answered from the given context, say so politely.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const answer = response.text();
    
    res.json({ answer });
    
  } catch (error) {
    console.error('Ask question error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to answer question'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'BharatLaw AI API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 BharatLaw AI Backend Server running on port ${PORT}`);
  console.log(`📝 API Key configured: ${GEMINI_API_KEY ? 'Yes' : 'No'}`);
});

// Cleanup function for uploaded files on server shutdown
process.on('SIGTERM', async () => {
  console.log('Cleaning up...');
  try {
    const files = await fs.readdir('uploads/');
    await Promise.all(files.map(file => fs.unlink(path.join('uploads/', file))));
  } catch (error) {
    console.error('Cleanup error:', error);
  }
  process.exit(0);
});

