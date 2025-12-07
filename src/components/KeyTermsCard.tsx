import { Calendar, DollarSign, MapPin, Users, Clock } from "lucide-react";
import { KeyTerms } from "@/services/api";

interface KeyTermsCardProps {
  keyTerms: KeyTerms;
}

const KeyTermsCard = ({ keyTerms }: KeyTermsCardProps) => {
  const hasAnyTerms = 
    keyTerms.parties.length > 0 ||
    keyTerms.dates.length > 0 ||
    keyTerms.amounts.length > 0 ||
    keyTerms.deadlines.length > 0 ||
    keyTerms.locations.length > 0;

  if (!hasAnyTerms) return null;

  return (
    <div className="bg-card rounded-xl p-6 shadow-card border border-border">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span className="text-2xl">🔑</span>
        Key Information
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {keyTerms.parties.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Users className="w-4 h-4" />
              Parties Involved
            </div>
            <ul className="space-y-1">
              {keyTerms.parties.map((party, i) => (
                <li key={i} className="text-sm pl-6 text-foreground">• {party}</li>
              ))}
            </ul>
          </div>
        )}

        {keyTerms.dates.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Calendar className="w-4 h-4" />
              Important Dates
            </div>
            <ul className="space-y-1">
              {keyTerms.dates.map((date, i) => (
                <li key={i} className="text-sm pl-6 text-foreground">• {date}</li>
              ))}
            </ul>
          </div>
        )}

        {keyTerms.amounts.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <DollarSign className="w-4 h-4" />
              Monetary Amounts
            </div>
            <ul className="space-y-1">
              {keyTerms.amounts.map((amount, i) => (
                <li key={i} className="text-sm pl-6 text-foreground">• {amount}</li>
              ))}
            </ul>
          </div>
        )}

        {keyTerms.deadlines.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Clock className="w-4 h-4" />
              Deadlines
            </div>
            <ul className="space-y-1">
              {keyTerms.deadlines.map((deadline, i) => (
                <li key={i} className="text-sm pl-6 text-foreground font-medium text-orange-600 dark:text-orange-400">
                  • {deadline}
                </li>
              ))}
            </ul>
          </div>
        )}

        {keyTerms.locations.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <MapPin className="w-4 h-4" />
              Locations
            </div>
            <ul className="space-y-1">
              {keyTerms.locations.map((location, i) => (
                <li key={i} className="text-sm pl-6 text-foreground">• {location}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default KeyTermsCard;
