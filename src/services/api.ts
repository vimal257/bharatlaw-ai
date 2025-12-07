// API functions for BharatLaw AI

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface Risk {
  level: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  suggestion: string;
}

export interface KeyTerms {
  parties: string[];
  dates: string[];
  amounts: string[];
  deadlines: string[];
  locations: string[];
}

export interface RiskAssessment {
  risks: Risk[];
  overallRisk: 'high' | 'medium' | 'low' | 'unknown';
}

export interface AnalysisResult {
  summary: string;
  explanation: string;
  actions: string[];
  documentType?: string;
  keyTerms?: KeyTerms;
  riskAssessment?: RiskAssessment;
}

export interface TranslatedResult {
  summary: string;
  explanation: string;
  actions: string[];
  language: string;
  documentType?: string;
  keyTerms?: KeyTerms;
  riskAssessment?: RiskAssessment;
}

/**
 * Upload and analyze a document using Gemini AI
 * @param file - The document file to analyze
 * @returns Promise with analysis results
 */
export const analyzeDocument = async (file: File): Promise<AnalysisResult> => {
  // Validate file type
  const validTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'image/jpeg',
    'image/png',
    'image/jpg'
  ];

  if (!validTypes.includes(file.type)) {
    throw new Error('Unsupported file type. Please upload PDF, DOC, DOCX, TXT, or image files.');
  }

  // Validate file size (10MB limit)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    throw new Error('File size exceeds 10MB limit. Please upload a smaller file.');
  }

  try {
    // Create FormData for file upload
    const formData = new FormData();
    formData.append('document', file);

    // Make API request to backend
    const response = await axios.post<AnalysisResult>(
      `${API_BASE_URL}/api/analyze`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000, // 60 second timeout for large files
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        // Server responded with error
        const message = error.response.data?.error || error.response.data?.message || 'An error occurred while analyzing the document';
        throw new Error(message);
      } else if (error.request) {
        // Request made but no response
        throw new Error('Unable to connect to the server. Please make sure the backend server is running.');
      } else {
        // Error setting up request
        throw new Error(error.message || 'An error occurred while uploading the document');
      }
    } else {
      throw new Error('An unexpected error occurred');
    }
  }
};

/**
 * Translate analysis results to a different language using Gemini AI
 * @param result - The analysis result to translate
 * @param lang - Target language (English, Hindi, Telugu, Tamil, Kannada)
 * @returns Promise with translated results
 */
export const translateResults = async (
  result: AnalysisResult,
  lang: string
): Promise<TranslatedResult> => {
  // If English, return original
  if (lang === 'English') {
    return Promise.resolve({
      ...result,
      language: 'English'
    });
  }

  try {
    // Make API request to backend for translation
    const response = await axios.post<TranslatedResult>(
      `${API_BASE_URL}/api/translate`,
      {
        result: result,
        language: lang
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 30000, // 30 second timeout for translation
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        // Server responded with error
        const message = error.response.data?.error || error.response.data?.message || 'Failed to translate the content';
        throw new Error(message);
      } else if (error.request) {
        // Request made but no response
        throw new Error('Unable to connect to the server. Please make sure the backend server is running.');
      } else {
        // Error setting up request
        throw new Error(error.message || 'An error occurred while translating');
      }
    } else {
      throw new Error('An unexpected error occurred during translation');
    }
  }
};

/**
 * Ask a question about the analyzed document
 * @param question - The question to ask
 * @param documentContext - The document analysis context
 * @returns Promise with the answer
 */
export const askQuestion = async (
  question: string,
  documentContext: AnalysisResult
): Promise<string> => {
  try {
    const response = await axios.post<{ answer: string }>(
      `${API_BASE_URL}/api/ask`,
      {
        question,
        context: documentContext
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );

    return response.data.answer;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        const message = error.response.data?.error || 'Failed to get answer';
        throw new Error(message);
      } else if (error.request) {
        throw new Error('Unable to connect to the server.');
      } else {
        throw new Error(error.message || 'An error occurred');
      }
    } else {
      throw new Error('An unexpected error occurred');
    }
  }
};

// Legacy function name for backward compatibility
export const simulateUpload = analyzeDocument;
export const simulateTranslate = translateResults;
