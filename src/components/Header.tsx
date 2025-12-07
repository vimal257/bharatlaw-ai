import { Scale } from "lucide-react";
import { Link } from "react-router-dom";

const Header = () => {
  return (
    <header className="w-full py-4 px-4 md:px-6 border-b border-border/50 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center shadow-button transition-transform duration-300 group-hover:scale-105">
            <Scale className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-heading font-bold text-foreground">
              Bharat<span className="text-gradient">Law</span> AI
            </h1>
            <p className="text-xs text-muted-foreground hidden sm:block">Legal Documents Made Simple</p>
          </div>
        </Link>
        
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full hidden md:inline-block">
            ✨ AI-Powered
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
