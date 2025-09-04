import { Button } from "@/components/ui/button";
import { Link2, BarChart3 } from "lucide-react";

interface NavigationProps {
  activeTab: "shortener" | "statistics";
  onTabChange: (tab: "shortener" | "statistics") => void;
}

export default function Navigation({
  activeTab,
  onTabChange,
}: NavigationProps) {
  return (
    <nav className="w-full max-w-4xl mx-auto mb-8">
      <div className="flex flex-col sm:flex-row gap-4 p-4 bg-card rounded-lg shadow-card border border-border">
        <div className="flex-1">
          <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            URL Shortener
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Professional URL shortening with analytics
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant={activeTab === "shortener" ? "default" : "outline"}
            onClick={() => onTabChange("shortener")}
            className="flex items-center gap-2"
          >
            <Link2 className="h-4 w-4" />
            Shortener
          </Button>
          <Button
            variant={activeTab === "statistics" ? "default" : "outline"}
            onClick={() => onTabChange("statistics")}
            className="flex items-center gap-2"
          >
            <BarChart3 className="h-4 w-4" />
            Statistics
          </Button>
        </div>
      </div>
    </nav>
  );
}
