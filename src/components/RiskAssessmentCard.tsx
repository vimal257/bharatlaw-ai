import { AlertTriangle, AlertCircle, Info, Shield } from "lucide-react";
import { RiskAssessment } from "@/services/api";

interface RiskAssessmentCardProps {
  riskAssessment: RiskAssessment;
}

const RiskAssessmentCard = ({ riskAssessment }: RiskAssessmentCardProps) => {
  if (!riskAssessment.risks || riskAssessment.risks.length === 0) return null;

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800';
      case 'medium':
        return 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950 border-orange-200 dark:border-orange-800';
      case 'low':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800';
      default:
        return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-950 border-gray-200 dark:border-gray-800';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'high':
        return <AlertTriangle className="w-5 h-5" />;
      case 'medium':
        return <AlertCircle className="w-5 h-5" />;
      case 'low':
        return <Info className="w-5 h-5" />;
      default:
        return <Shield className="w-5 h-5" />;
    }
  };

  const getOverallRiskBadge = () => {
    const level = riskAssessment.overallRisk;
    const colors = getRiskColor(level);
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${colors}`}>
        {getRiskIcon(level)}
        {level.charAt(0).toUpperCase() + level.slice(1)} Risk
      </span>
    );
  };

  return (
    <div className="bg-card rounded-xl p-6 shadow-card border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <span className="text-2xl">⚠️</span>
          Risk Assessment
        </h3>
        {getOverallRiskBadge()}
      </div>
      
      <div className="space-y-4">
        {riskAssessment.risks.map((risk, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg border ${getRiskColor(risk.level)}`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                {getRiskIcon(risk.level)}
              </div>
              <div className="flex-1 space-y-2">
                <h4 className="font-semibold">{risk.title}</h4>
                <p className="text-sm opacity-90">{risk.description}</p>
                {risk.suggestion && (
                  <div className="mt-2 pt-2 border-t border-current/20">
                    <p className="text-sm font-medium">💡 Suggestion:</p>
                    <p className="text-sm opacity-90">{risk.suggestion}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RiskAssessmentCard;
