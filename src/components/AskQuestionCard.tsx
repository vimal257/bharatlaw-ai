import { useState } from "react";
import { MessageCircle, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AnalysisResult, askQuestion } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface AskQuestionCardProps {
  analysisResult: AnalysisResult;
}

interface QA {
  question: string;
  answer: string;
}

const AskQuestionCard = ({ analysisResult }: AskQuestionCardProps) => {
  const [question, setQuestion] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [qaHistory, setQaHistory] = useState<QA[]>([]);
  const { toast } = useToast();

  const handleAsk = async () => {
    if (!question.trim() || isAsking) return;

    setIsAsking(true);
    const currentQuestion = question;
    setQuestion("");

    try {
      const answer = await askQuestion(currentQuestion, analysisResult);
      setQaHistory(prev => [...prev, { question: currentQuestion, answer }]);
    } catch (error) {
      console.error("Ask question error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to get answer",
        variant: "destructive",
      });
    } finally {
      setIsAsking(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  };

  return (
    <div className="bg-card rounded-xl p-6 shadow-card border border-border">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <MessageCircle className="w-5 h-5" />
        Ask Questions About This Document
      </h3>

      {/* Q&A History */}
      {qaHistory.length > 0 && (
        <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
          {qaHistory.map((qa, index) => (
            <div key={index} className="space-y-2">
              <div className="bg-primary/10 rounded-lg p-3">
                <p className="text-sm font-medium text-primary">Q: {qa.question}</p>
              </div>
              <div className="bg-muted rounded-lg p-3">
                <p className="text-sm text-foreground">A: {qa.answer}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-2">
        <Input
          placeholder="Ask a question about this document..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isAsking}
          className="flex-1"
        />
        <Button
          onClick={handleAsk}
          disabled={!question.trim() || isAsking}
          size="icon"
        >
          {isAsking ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Suggested Questions */}
      {qaHistory.length === 0 && (
        <div className="mt-4">
          <p className="text-xs text-muted-foreground mb-2">Suggested questions:</p>
          <div className="flex flex-wrap gap-2">
            {[
              "What are the key obligations?",
              "What are the payment terms?",
              "What happens if I breach this?",
              "Can I terminate this agreement?"
            ].map((suggested, i) => (
              <button
                key={i}
                onClick={() => setQuestion(suggested)}
                className="text-xs px-3 py-1 rounded-full bg-muted hover:bg-muted/80 transition-colors"
              >
                {suggested}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AskQuestionCard;
