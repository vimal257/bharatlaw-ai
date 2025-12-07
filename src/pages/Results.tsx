import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FileText, MessageSquare, ListChecks, ArrowLeft, CheckCircle2, Volume2, VolumeX, Info, Download, FileDown, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Header from "@/components/Header";
import ResultCard from "@/components/ResultCard";
import LanguageSelector from "@/components/LanguageSelector";
import LoadingSpinner from "@/components/LoadingSpinner";
import KeyTermsCard from "@/components/KeyTermsCard";
import RiskAssessmentCard from "@/components/RiskAssessmentCard";
import AskQuestionCard from "@/components/AskQuestionCard";
import { AnalysisResult, TranslatedResult, translateResults } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import jsPDF from 'jspdf';
import '../styles/print.css';

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { result, fileName } = (location.state as { result: AnalysisResult; fileName: string }) || {};
  
  const [language, setLanguage] = useState("English");
  const [translatedResult, setTranslatedResult] = useState<TranslatedResult | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSynthesis] = useState(() => window.speechSynthesis);
  const [showVoiceHelp, setShowVoiceHelp] = useState(false);

  useEffect(() => {
    if (!result) {
      navigate("/");
      return;
    }
    
    setTranslatedResult({
      ...result,
      language: "English"
    });
  }, [result, navigate]);

  // Load voices on mount (needed for some browsers)
  useEffect(() => {
    const loadVoices = () => {
      speechSynthesis.getVoices();
    };
    
    loadVoices();
    
    // Some browsers need this event
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, [speechSynthesis]);

  const handleLanguageChange = async (newLang: string) => {
    if (!result) return;
    
    setLanguage(newLang);
    setIsTranslating(true);

    try {
      const translated = await translateResults(result, newLang);
      setTranslatedResult(translated);
      toast({
        title: "Translation Complete",
        description: `Content translated to ${newLang}`,
      });
    } catch (error) {
      console.error("Translation failed:", error);
      const errorMessage = error instanceof Error ? error.message : "Translation failed. Please try again.";
      toast({
        title: "Translation Failed",
        description: errorMessage,
        variant: "destructive",
      });
      // Revert to previous language on error
      setLanguage(translatedResult?.language || "English");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleAnalyzeAnother = () => {
    // Stop any ongoing speech
    if (isSpeaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    navigate("/");
  };

  const handleExportPDF = () => {
    if (!translatedResult) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - 2 * margin;
    let yPosition = 20;

    // Title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Legal Document Analysis', margin, yPosition);
    yPosition += 10;

    // File name
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Document: ${fileName}`, margin, yPosition);
    yPosition += 5;
    doc.text(`Language: ${language}`, margin, yPosition);
    yPosition += 5;
    doc.text(`Date: ${new Date().toLocaleDateString()}`, margin, yPosition);
    yPosition += 15;

    // Summary
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Summary', margin, yPosition);
    yPosition += 7;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const summaryLines = doc.splitTextToSize(translatedResult.summary, maxWidth);
    doc.text(summaryLines, margin, yPosition);
    yPosition += summaryLines.length * 5 + 10;

    // Check if we need a new page
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }

    // Explanation
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Simplified Explanation', margin, yPosition);
    yPosition += 7;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const explanationLines = doc.splitTextToSize(translatedResult.explanation, maxWidth);
    doc.text(explanationLines, margin, yPosition);
    yPosition += explanationLines.length * 5 + 10;

    // Check if we need a new page
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }

    // Next Steps
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Next Steps', margin, yPosition);
    yPosition += 7;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    translatedResult.actions.forEach((action, index) => {
      const actionText = `${index + 1}. ${action}`;
      const actionLines = doc.splitTextToSize(actionText, maxWidth - 5);
      doc.text(actionLines, margin + 5, yPosition);
      yPosition += actionLines.length * 5 + 3;

      // Check if we need a new page
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
    });

    // Save PDF
    const safeFileName = fileName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    doc.save(`${safeFileName}_analysis.pdf`);

    toast({
      title: "PDF Downloaded",
      description: "Analysis exported successfully",
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportText = () => {
    if (!translatedResult) return;

    const textContent = `
LEGAL DOCUMENT ANALYSIS
========================

Document: ${fileName}
Language: ${language}
Date: ${new Date().toLocaleDateString()}

SUMMARY
-------
${translatedResult.summary}

SIMPLIFIED EXPLANATION
----------------------
${translatedResult.explanation}

NEXT STEPS
----------
${translatedResult.actions.map((action, i) => `${i + 1}. ${action}`).join('\n')}

---
Generated by BharatLaw AI
`;

    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeFileName = fileName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    a.download = `${safeFileName}_analysis.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Text File Downloaded",
      description: "Analysis exported successfully",
    });
  };

  const speakText = (text: string, voice: SpeechSynthesisVoice | null, lang: string) => {
    return new Promise<void>((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      
      if (voice) {
        utterance.voice = voice;
      }
      utterance.lang = lang;
      utterance.rate = 0.9;
      utterance.volume = 1;

      utterance.onend = () => {
        console.log('✅ Finished speaking');
        resolve();
      };

      utterance.onerror = () => {
        console.log('⚠️ Speech error, continuing...');
        resolve();
      };

      console.log('🔊 Speaking:', text.substring(0, 50) + '...');
      speechSynthesis.speak(utterance);
    });
  };

  const handleReadAloud = () => {
    if (!translatedResult) return;

    if (isSpeaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    speechSynthesis.cancel();
    setIsSpeaking(true);
    
    // Get voices
    const voices = speechSynthesis.getVoices();
    console.log('🔊 Starting read aloud...');
    
    // Language mapping with full locale codes
    const languageMap: { [key: string]: string[] } = {
      'English': ['en-US', 'en-GB', 'en-IN', 'en'],
      'Hindi': ['hi-IN', 'hi'],
      'Telugu': ['te-IN', 'te'],
      'Tamil': ['ta-IN', 'ta'],
      'Kannada': ['kn-IN', 'kn']
    };
    
    const targetLangCodes = languageMap[language] || ['en'];
    
    console.log('🔍 Looking for voice for:', language, 'Codes:', targetLangCodes);
    console.log('📢 Available voices:', voices.map(v => `${v.name} (${v.lang})`));
    
    // Find voice for the language (prefer Microsoft, avoid Google as they don't work in Chrome)
    let voice: SpeechSynthesisVoice | null = null;
    
    // Try to find Microsoft/Windows voice for target language
    for (const langCode of targetLangCodes) {
      voice = voices.find(v => 
        v.lang.startsWith(langCode) && 
        (v.name.includes('Microsoft') || v.name.includes('Windows'))
      ) || null;
      if (voice) break;
    }
    
    // If no Microsoft voice, try any non-Google voice
    if (!voice) {
      for (const langCode of targetLangCodes) {
        voice = voices.find(v => 
          v.lang.startsWith(langCode) && 
          !v.name.includes('Google')
        ) || null;
        if (voice) break;
      }
    }
    
    // Fallback to English if no voice found
    if (!voice) {
      console.warn(`⚠️ No ${language} voice found. Available voices:`, voices.map(v => `${v.name} (${v.lang})`));
      voice = voices.find(v => 
        v.lang.startsWith('en') && 
        (v.name.includes('Microsoft') || v.name.includes('Windows'))
      ) || voices.find(v => v.lang.startsWith('en')) || voices[0] || null;
      
      if (language !== 'English') {
        toast({
          title: `${language} Voice Not Available`,
          description: `No ${language} voice installed on your system. Using English voice. Click the info button (ℹ️) for installation instructions.`,
          duration: 6000,
        });
      }
    }
    
    console.log('✅ Using voice:', voice?.name, voice?.lang);
    
    // Create full text
    const text = `Summary: ${translatedResult.summary}. Explanation: ${translatedResult.explanation}. Next Steps: ${translatedResult.actions.join('. ')}`;
    
    console.log('Text length:', text.length, 'characters');
    
    // Create utterance
    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || 'en-US';
    utterance.rate = 0.9;
    utterance.volume = 1;
    
    utterance.onstart = () => {
      console.log('🎤 Speech started!');
    };
    
    utterance.onend = () => {
      console.log('✅ Speech ended!');
      setIsSpeaking(false);
    };
    
    utterance.onerror = (e) => {
      // Ignore "interrupted" errors when user stops
      if (e.error === 'interrupted' || e.error === 'canceled') {
        console.log('Speech was stopped');
        return;
      }
      console.error('❌ Speech error:', e);
      setIsSpeaking(false);
    };
    
    // Speak immediately
    console.log('Calling speechSynthesis.speak()...');
    speechSynthesis.speak(utterance);
    console.log('Speech queued. Speaking:', speechSynthesis.speaking, 'Pending:', speechSynthesis.pending);
    
    // Chrome workaround: resume if paused
    setTimeout(() => {
      if (speechSynthesis.paused) {
        console.log('Resuming paused speech...');
        speechSynthesis.resume();
      }
    }, 100);
  };

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
      }
    };
  }, [speechSynthesis]);

  if (!result || !translatedResult) {
    return (
      <div className="min-h-screen hero-gradient flex items-center justify-center">
        <LoadingSpinner message="Loading results..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen hero-gradient">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 md:px-6 py-8">
        {/* Premium SaaS-Level Header */}
        <div className="border-b border-border/50 pb-6 mb-8 animate-fade-in">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            
            {/* Left Side - Context Group */}
            <div className="flex-1 min-w-0">
              {/* Title */}
              <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-2">
                Analysis Results
              </h2>
              
              {/* Filename with Badge */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-muted-foreground truncate">
                  {fileName}
                </span>
                {translatedResult.documentType && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50">
                    {translatedResult.documentType}
                  </span>
                )}
              </div>
            </div>
            
            {/* Right Side - Action Toolbar */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Language Selector */}
              <LanguageSelector
                value={language}
                onChange={handleLanguageChange}
                disabled={isTranslating}
              />
              
              {/* Read Aloud - Secondary Action */}
              <div className="flex items-center gap-1">
                <Button
                  onClick={handleReadAloud}
                  variant={isSpeaking ? "default" : "ghost"}
                  size="default"
                  className="gap-2"
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-4 h-4" />
                      <span className="hidden sm:inline">Stop</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4" />
                      <span className="hidden sm:inline">Read Aloud</span>
                    </>
                  )}
                </Button>
                {language !== 'English' && (
                  <Button
                    onClick={() => setShowVoiceHelp(!showVoiceHelp)}
                    variant="ghost"
                    size="icon"
                    title="Voice setup help"
                    className="h-9 w-9"
                  >
                    <Info className="w-4 h-4" />
                  </Button>
                )}
              </div>
              
              {/* Export - Primary Action */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="default" 
                    size="default" 
                    className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Export</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={handleExportPDF}>
                    <FileDown className="w-4 h-4 mr-2" />
                    Download as PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportText}>
                    <FileText className="w-4 h-4 mr-2" />
                    Download as Text
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handlePrint}>
                    <Printer className="w-4 h-4 mr-2" />
                    Print
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Translation Loading Overlay */}
        {isTranslating && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-card rounded-xl p-8 shadow-card">
              <LoadingSpinner message={`Translating to ${language}...`} />
            </div>
          </div>
        )}

        {/* Voice Setup Help */}
        {showVoiceHelp && language !== 'English' && (
          <div className="mb-6 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4 animate-fade-in">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                  Enable {language} Voice on Windows
                </h3>
                <ol className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                  <li>1. Open <strong>Windows Settings</strong> (Win + I)</li>
                  <li>2. Go to <strong>Time & Language</strong> → <strong>Language & Region</strong></li>
                  <li>3. Click <strong>Add a language</strong> and search for <strong>{language}</strong></li>
                  <li>4. Select <strong>{language} (India)</strong> and click <strong>Next</strong></li>
                  <li>5. Check <strong>Text-to-speech</strong> option and click <strong>Install</strong></li>
                  <li>6. Wait for the language pack to download and install</li>
                  <li>7. <strong>Restart your browser</strong> after installation completes</li>
                </ol>
                <div className="mt-3 p-3 bg-blue-100 dark:bg-blue-900 rounded border border-blue-300 dark:border-blue-700">
                  <p className="text-xs text-blue-900 dark:text-blue-100 font-medium mb-1">
                    ⚠️ Important for {language}:
                  </p>
                  <p className="text-xs text-blue-800 dark:text-blue-200">
                    Make sure to install the <strong>Text-to-speech (TTS)</strong> feature when adding the language. 
                    Without this, the voice won't work even if the language is installed.
                  </p>
                </div>
                <p className="mt-3 text-xs text-blue-700 dark:text-blue-300">
                  Note: Until you install the voice pack, the app will use English voice to read {language} text.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Results Cards */}
        <div className="space-y-6 mb-8">
          <ResultCard title="Summary" icon={FileText} delay={0}>
            <p className="whitespace-pre-wrap">{translatedResult.summary}</p>
          </ResultCard>

          <ResultCard title="Simplified Explanation" icon={MessageSquare} delay={100}>
            <div className="whitespace-pre-wrap">{translatedResult.explanation}</div>
          </ResultCard>

          <ResultCard title="Next Steps" icon={ListChecks} delay={200}>
            <ul className="space-y-3">
              {translatedResult.actions.map((action, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </ResultCard>

          {/* Key Terms */}
          {translatedResult.keyTerms && (
            <div className="animate-fade-in" style={{ animationDelay: "300ms" }}>
              <KeyTermsCard keyTerms={translatedResult.keyTerms} />
            </div>
          )}

          {/* Risk Assessment */}
          {translatedResult.riskAssessment && (
            <div className="animate-fade-in" style={{ animationDelay: "400ms" }}>
              <RiskAssessmentCard riskAssessment={translatedResult.riskAssessment} />
            </div>
          )}

          {/* Ask Questions */}
          <div className="animate-fade-in" style={{ animationDelay: "500ms" }}>
            <AskQuestionCard analysisResult={result} />
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-center animate-slide-up" style={{ animationDelay: "300ms" }}>
          <Button
            onClick={handleAnalyzeAnother}
            variant="outline"
            size="lg"
            className="px-8"
          >
            <ArrowLeft className="mr-2 w-5 h-5" />
            Analyze another document
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Results;
