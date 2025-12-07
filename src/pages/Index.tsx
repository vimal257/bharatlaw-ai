import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, FileText, Shield, Zap, MessageCircle, AlertTriangle, Calendar, Globe, Volume2, Download, FileType, Lock, ShieldCheck, Eye, CheckCircle, Sparkles, Languages, Zap as Lightning } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import FileUpload from "@/components/FileUpload";
import LoadingSpinner from "@/components/LoadingSpinner";
import { analyzeDocument, AnalysisResult } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setError("");
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setError("");
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError("Please select a file to analyze");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result: AnalysisResult = await analyzeDocument(selectedFile);
      navigate("/results", { state: { result, fileName: selectedFile.name } });
    } catch (err) {
      const message = err instanceof Error ? err.message : "An error occurred while analyzing the document";
      setError(message);
      toast({
        title: "Analysis Failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const mainFeatures = [
    {
      icon: FileText,
      title: "Smart Summary",
      description: "Get key points extracted automatically",
      color: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
      borderColor: "border-teal-200 dark:border-teal-800/50"
    },
    {
      icon: Zap,
      title: "Simple Explanation",
      description: "Complex legal terms made easy to understand",
      color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      borderColor: "border-emerald-200 dark:border-emerald-800/50"
    },
    {
      icon: Shield,
      title: "Actionable Steps",
      description: "Know exactly what to do next",
      color: "bg-green-500/10 text-green-600 dark:text-green-400",
      borderColor: "border-green-200 dark:border-green-800/50"
    }
  ];

  const advancedFeatures = [
    {
      icon: FileType,
      title: "Document Classification",
      description: "Auto-detect document type (Contract, Agreement, Notice, etc.)"
    },
    {
      icon: Calendar,
      title: "Key Terms Extraction",
      description: "Extract parties, dates, amounts, deadlines, and locations"
    },
    {
      icon: AlertTriangle,
      title: "Risk Assessment",
      description: "Identify potential risks with severity levels and mitigation tips"
    },
    {
      icon: MessageCircle,
      title: "Ask Questions",
      description: "Chat with your document and get instant clarifications"
    },
    {
      icon: Globe,
      title: "Multi-Language Support",
      description: "Translate to Hindi, Tamil, Telugu, and Kannada"
    },
    {
      icon: Volume2,
      title: "Read Aloud",
      description: "Listen to analysis in native voices"
    },
    {
      icon: Download,
      title: "Export Options",
      description: "Download as PDF, Text, or Print"
    }
  ];

  return (
    <div className="min-h-screen hero-gradient">
      <Header />
      
      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-16">
        {/* Hero Section */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            Powered by NXTWAVExOPENAI
          </div>
          <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground mb-4">
            Understand legal documents
            <br />
            <span className="text-gradient">in simple language</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Upload any legal document and get a clear summary, simplified explanation, 
            risk assessment, and actionable next steps in seconds.
          </p>
          
          {/* Quick Stats - Professional SaaS Style */}
          <div className="flex flex-wrap justify-center gap-6 md:gap-8">
            {/* AI-Powered Analysis */}
            <div className="flex items-center gap-2.5 group">
              <div className="relative">
                <div className="absolute inset-0 bg-green-500/20 rounded-lg blur-md group-hover:blur-lg transition-all"></div>
                <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-sm group-hover:shadow-md transition-all">
                  <Sparkles className="w-4 h-4 text-white" strokeWidth={2.5} />
                </div>
              </div>
              <span className="text-sm font-medium text-foreground group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                AI-Powered Analysis
              </span>
            </div>

            {/* Separator */}
            <div className="hidden md:block w-px h-8 bg-border/50"></div>

            {/* 5 Languages Supported */}
            <div className="flex items-center gap-2.5 group">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500/20 rounded-lg blur-md group-hover:blur-lg transition-all"></div>
                <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm group-hover:shadow-md transition-all">
                  <Languages className="w-4 h-4 text-white" strokeWidth={2.5} />
                </div>
              </div>
              <span className="text-sm font-medium text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                5 Languages Supported
              </span>
            </div>

            {/* Separator */}
            <div className="hidden md:block w-px h-8 bg-border/50"></div>

            {/* Instant Results */}
            <div className="flex items-center gap-2.5 group">
              <div className="relative">
                <div className="absolute inset-0 bg-purple-500/20 rounded-lg blur-md group-hover:blur-lg transition-all"></div>
                <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-sm group-hover:shadow-md transition-all">
                  <Lightning className="w-4 h-4 text-white" strokeWidth={2.5} />
                </div>
              </div>
              <span className="text-sm font-medium text-foreground group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                Instant Results
              </span>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="max-w-2xl mx-auto mb-12">
          {isLoading ? (
            <div className="bg-card rounded-xl shadow-card p-12 flex items-center justify-center">
              <LoadingSpinner message="Analyzing your document..." size="lg" />
            </div>
          ) : (
            <div className="animate-slide-up" style={{ animationDelay: "100ms" }}>
              <FileUpload
                onFileSelect={handleFileSelect}
                selectedFile={selectedFile}
                onClear={handleClearFile}
                error={error}
              />
              
              {/* Trust Signal - Privacy Assurance */}
              <div className="mt-4 p-4 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800/50 rounded-lg">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-green-900 dark:text-green-100">
                      Your documents are encrypted and processed securely. No data is stored.
                    </p>
                    <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                      We use end-to-end encryption and delete all files immediately after processing.
                    </p>
                  </div>
                </div>
              </div>
              
              {/* CTA Button with Accent Color */}
              <div className="mt-6 flex flex-col items-center gap-4">
                <Button
                  onClick={handleAnalyze}
                  disabled={!selectedFile}
                  size="lg"
                  className="px-8 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg shadow-orange-500/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-orange-500/60 disabled:opacity-50 disabled:scale-100 disabled:shadow-none font-semibold"
                >
                  Analyze Document
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                
                {/* Trust Icons Row */}
                <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-green-600 dark:text-green-400" />
                    <span>256-bit SSL</span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-muted-foreground/30"></div>
                  <div className="flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-green-600 dark:text-green-400" />
                    <span>Private & Secure</span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-muted-foreground/30"></div>
                  <div className="flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-green-600 dark:text-green-400" />
                    <span>No Data Retention</span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-muted-foreground/30"></div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                    <span>DPDP ACT</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main Features Section */}
        <div className="grid md:grid-cols-3 gap-6 mb-16 animate-slide-up" style={{ animationDelay: "200ms" }}>
          {mainFeatures.map((feature, index) => (
            <div
              key={feature.title}
              className={`card-gradient rounded-xl p-6 shadow-card hover:shadow-card-hover transition-all duration-300 border ${feature.borderColor}`}
              style={{ animationDelay: `${300 + index * 100}ms` }}
            >
              <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-4 shadow-sm`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-heading font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Advanced Features Section */}
        <div className="mb-12 animate-fade-in" style={{ animationDelay: "400ms" }}>
          <div className="text-center mb-8">
            <h3 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-3">
              Powered by AI
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Advanced features to help you understand every aspect of your legal documents
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {advancedFeatures.map((feature, index) => (
              <div
                key={feature.title}
                className="bg-card/50 backdrop-blur-sm rounded-lg p-4 border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-md"
                style={{ animationDelay: `${500 + index * 50}ms` }}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1 text-sm">
                      {feature.title}
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* How It Works Section */}
        <div className="bg-card/30 backdrop-blur-sm rounded-2xl p-8 mb-12 border border-border animate-fade-in" style={{ animationDelay: "600ms" }}>
          <h3 className="text-xl font-heading font-bold text-foreground mb-6 text-center">
            How It Works
          </h3>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: "1", title: "Upload", desc: "Upload your legal document" },
              { step: "2", title: "Analyze", desc: "AI analyzes and extracts insights" },
              { step: "3", title: "Understand", desc: "Get summary, risks, and key terms" },
              { step: "4", title: "Act", desc: "Ask questions and take action" }
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold text-lg flex items-center justify-center mx-auto mb-3">
                  {item.step}
                </div>
                <h4 className="font-semibold text-foreground mb-1">{item.title}</h4>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Supported Languages */}
        <div className="text-center mb-12 animate-fade-in" style={{ animationDelay: "700ms" }}>
          <p className="text-sm text-muted-foreground mb-3">
            Available in multiple languages
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {['English', 'हिन्दी', 'தமிழ்', 'తెలుగు', 'ಕನ್ನಡ'].map((lang) => (
              <span key={lang} className="px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium">
                {lang}
              </span>
            ))}
          </div>
        </div>

        {/* Enhanced Security Footer */}
        <div className="text-center animate-fade-in" style={{ animationDelay: "800ms" }}>
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800/50 rounded-full">
            <ShieldCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span className="text-sm font-medium text-green-900 dark:text-green-100">
              Bank-Level Security • Zero Data Retention • 100% Private
            </span>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
