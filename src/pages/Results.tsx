import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FileText, MessageSquare, ListChecks, ArrowLeft, CheckCircle2, Volume2, VolumeX, Info, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import ResultCard from "@/components/ResultCard";
import LanguageSelector from "@/components/LanguageSelector";
import LoadingSpinner from "@/components/LoadingSpinner";
import { AnalysisResult, TranslatedResult, translateResults } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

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
    
    // Language mapping
    const languageMap: { [key: string]: string } = {
      'English': 'en',
      'Hindi': 'hi',
      'Telugu': 'te',
      'Tamil': 'ta',
      'Kannada': 'kn'
    };
    
    const targetLang = languageMap[language] || 'en';
    
    // Find voice for the language (prefer Microsoft, avoid Google)
    let voice = voices.find(v => 
      v.lang.startsWith(targetLang) && 
      (v.name.includes('Microsoft') || v.name.includes('Windows'))
    );
    
    // If no Microsoft voice, try any non-Google voice
    if (!voice) {
      voice = voices.find(v => 
        v.lang.startsWith(targetLang) && 
        !v.name.includes('Google')
      );
    }
    
    // Fallback to English if no voice found
    if (!voice) {
      console.warn(`No ${language} voice found. Available voices:`, voices.map(v => `${v.name} (${v.lang})`));
      voice = voices.find(v => v.lang.startsWith('en')) || voices[0];
      if (language !== 'English') {
        toast({
          title: `${language} Voice Not Available`,
          description: `No ${language} voice installed. Using English voice. Click the info button (ℹ️) for installation instructions.`,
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
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 animate-fade-in">
          <div>
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-2">
              Analysis Results
            </h2>
            <p className="text-muted-foreground">
              <span className="font-medium">{fileName}</span>
            </p>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Button
                onClick={handleReadAloud}
                variant={isSpeaking ? "default" : "outline"}
                size="default"
                className="gap-2"
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-4 h-4" />
                    <span className="hidden sm:inline">Stop Reading</span>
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
                >
                  <Info className="w-4 h-4" />
                </Button>
              )}
            </div>
            <LanguageSelector
              value={language}
              onChange={handleLanguageChange}
              disabled={isTranslating}
            />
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
                  <li>3. Click <strong>Add a language</strong> and select <strong>{language}</strong></li>
                  <li>4. Click on {language} → <strong>Options</strong></li>
                  <li>5. Under Speech, click <strong>Download</strong> to install the speech pack</li>
                  <li>6. Restart your browser after installation</li>
                </ol>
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
