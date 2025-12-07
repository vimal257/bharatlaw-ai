# BharatLaw AI - Legal Document Analysis Platform

![Powered by NXTWAVExOPENAI](https://img.shields.io/badge/Powered%20by-NXTWAVExOPENAI-orange)
![React](https://img.shields.io/badge/React-18.x-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![Node.js](https://img.shields.io/badge/Node.js-18.x-green)
![Gemini AI](https://img.shields.io/badge/Gemini-2.5--flash-purple)

A premium SaaS platform that uses AI to analyze legal documents and provide simplified explanations in multiple Indian languages.

## 🌟 Features

### Core Analysis
- ✨ **AI-Powered Summary** - Get key points extracted automatically
- 📝 **Simplified Explanation** - Complex legal terms made easy to understand
- ✅ **Actionable Steps** - Know exactly what to do next

### Advanced AI Features
- 📄 **Document Classification** - Auto-detect document type (Contract, Agreement, Notice, etc.)
- 📅 **Key Terms Extraction** - Extract parties, dates, amounts, deadlines, and locations
- ⚠️ **Risk Assessment** - Identify potential risks with severity levels and mitigation suggestions
- 💬 **Interactive Q&A** - Chat with your document and get instant clarifications
- 💡 **Suggested Questions** - Quick-start questions for common queries

### Multi-Language Support
- 🌐 **5 Languages** - English, Hindi (हिन्दी), Tamil (தமிழ்), Telugu (తెలుగు), Kannada (ಕನ್ನಡ)
- 🔊 **Read Aloud** - Text-to-speech with native voice support
- 🗣️ **Voice Synthesis** - Browser-based speech for all languages

### Export & Share
- 📥 **Download as PDF** - Professional formatted PDF export
- 📄 **Download as Text** - Plain text export
- 🖨️ **Print-Friendly** - Optimized print layout

### Security & Privacy
- 🔒 **256-bit SSL Encryption** - Bank-level security
- 🛡️ **Zero Data Retention** - Documents deleted immediately after processing
- 👁️ **100% Private** - No data storage or tracking
- ✅ **GDPR Compliant** - Meets international privacy standards

## 🚀 Quick Start

### Prerequisites
- Node.js 18.x or higher
- npm or yarn
- Google Gemini API key

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/bharatlaw-ai.git
cd bharatlaw-ai
```

2. **Install dependencies**
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

3. **Configure API Key**

Create a `.env` file in the `server` directory:
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3001
NODE_ENV=development
```

Get your Gemini API key from: https://aistudio.google.com/app/apikey

4. **Start the application**

```bash
# Terminal 1 - Start backend server
cd server
npm start

# Terminal 2 - Start frontend
npm run dev
```

5. **Access the application**
- Frontend: http://localhost:8080
- Backend API: http://localhost:3001

## 📁 Project Structure

```
bharatlaw-ai/
├── src/
│   ├── components/
│   │   ├── ui/              # Shadcn UI components
│   │   ├── Header.tsx       # App header
│   │   ├── FileUpload.tsx   # File upload component
│   │   ├── KeyTermsCard.tsx # Key terms display
│   │   ├── RiskAssessmentCard.tsx # Risk display
│   │   └── AskQuestionCard.tsx # Q&A interface
│   ├── pages/
│   │   ├── Index.tsx        # Home page
│   │   └── Results.tsx      # Analysis results page
│   ├── services/
│   │   └── api.ts           # API service layer
│   └── styles/
│       └── print.css        # Print styles
├── server/
│   ├── index.js             # Express server
│   ├── package.json         # Backend dependencies
│   └── .env                 # Environment variables
├── public/                  # Static assets
└── README.md               # This file
```

## 🎨 Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Shadcn UI** - Component library
- **Lucide Icons** - Icon system
- **React Router** - Navigation
- **Axios** - HTTP client
- **jsPDF** - PDF generation

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **Google Gemini AI** - AI analysis
- **Multer** - File upload handling
- **CORS** - Cross-origin support
- **dotenv** - Environment management

## 📖 Usage Guide

### Analyzing a Document

1. **Upload Document**
   - Drag and drop or click to select
   - Supported formats: PDF, DOC, DOCX, TXT, JPG, PNG
   - Max size: 10MB

2. **View Analysis**
   - Document type classification
   - Summary and explanation
   - Action steps
   - Key terms (parties, dates, amounts, deadlines, locations)
   - Risk assessment with severity levels

3. **Ask Questions**
   - Use the Q&A interface to ask specific questions
   - Get instant AI-powered answers
   - View conversation history

4. **Translate**
   - Select language from dropdown
   - Content translates instantly
   - Read aloud in native voice

5. **Export**
   - Download as PDF
   - Download as Text
   - Print directly

### Enabling Native Voices (Windows)

For Hindi, Tamil, Telugu, or Kannada voices:

1. Open **Windows Settings** (Win + I)
2. Go to **Time & Language** → **Language & Region**
3. Click **Add a language**
4. Select your language (Hindi, Tamil, Telugu, or Kannada)
5. Click on the language → **Options**
6. Under **Speech**, click **Download**
7. Restart your browser

## 🔧 Configuration

### Environment Variables

**Backend (.env)**
```env
GEMINI_API_KEY=your_api_key_here
PORT=3001
NODE_ENV=development
```

**Frontend (optional)**
```env
VITE_API_URL=http://localhost:3001
```

### API Endpoints

- `POST /api/analyze` - Analyze document
- `POST /api/translate` - Translate results
- `POST /api/ask` - Ask questions about document
- `GET /api/health` - Health check

## 🎯 Features in Detail

### Document Classification
Automatically identifies document type:
- Contract
- Agreement
- Notice
- Legal Notice
- Court Document
- Property Document
- Employment Document
- Business Document

### Key Terms Extraction
Extracts and organizes:
- **Parties** - All people and organizations mentioned
- **Dates** - Important dates and timelines
- **Amounts** - Monetary values and figures
- **Deadlines** - Time-sensitive items (highlighted)
- **Locations** - Addresses and places

### Risk Assessment
Identifies risks with:
- **Severity Levels** - High, Medium, Low
- **Risk Description** - What the risk is
- **Mitigation Suggestions** - How to address it
- **Overall Risk Score** - Document-level assessment

### Interactive Q&A
- Ask specific questions about clauses
- Get clarifications on legal terms
- Suggested questions to get started
- Full conversation history
- Context-aware responses

## 🌍 Supported Languages

| Language | Code | Native Voice | Translation |
|----------|------|--------------|-------------|
| English  | en   | ✅ Yes       | ✅ Yes      |
| Hindi    | hi   | ✅ Yes*      | ✅ Yes      |
| Tamil    | ta   | ✅ Yes*      | ✅ Yes      |
| Telugu   | te   | ⚠️ Fallback  | ✅ Yes      |
| Kannada  | kn   | ⚠️ Fallback  | ✅ Yes      |

*Requires Windows language pack installation

## 🔒 Security & Privacy

### Data Protection
- All documents encrypted in transit (256-bit SSL)
- No data stored on servers
- Files deleted immediately after processing
- Zero data retention policy

### Compliance
- GDPR compliant
- No tracking or analytics
- Private and secure processing
- Bank-level encryption

## 🚧 Troubleshooting

### Common Issues

**"Unable to connect to server"**
- Ensure backend server is running on port 3001
- Check if API key is configured in `.env`
- Verify no firewall blocking

**"API quota exceeded"**
- Gemini free tier: 20 requests/day
- Wait for quota reset or upgrade plan
- Check usage at: https://aistudio.google.com/app/apikey

**"Voice not working"**
- Install Windows language pack for native voices
- Check browser audio permissions
- Ensure volume is not muted
- Try refreshing the page

**"Translation failed"**
- Check internet connection
- Verify API key is valid
- Try again after a moment

## 📊 API Quota Management

**Free Tier Limits:**
- 20 requests per day (Gemini 2.5-flash)
- Resets every 24 hours

**Optimization:**
- Enhanced analysis uses 1 API call per document
- Basic analysis available as fallback
- Efficient prompt engineering

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Powered by Google Gemini AI
- Built with React and Tailwind CSS
- UI components from Shadcn UI
- Icons from Lucide

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Check the troubleshooting section
- Review API documentation

## 🔄 Version History

### v1.0.0 (Current)
- ✅ AI-powered document analysis
- ✅ Multi-language support (5 languages)
- ✅ Document classification
- ✅ Key terms extraction
- ✅ Risk assessment
- ✅ Interactive Q&A
- ✅ Export to PDF/Text
- ✅ Read aloud functionality
- ✅ Premium SaaS UI/UX

---

**Made with ❤️ for simplifying legal documents**

**Powered by NXTWAVExOPENAI**
