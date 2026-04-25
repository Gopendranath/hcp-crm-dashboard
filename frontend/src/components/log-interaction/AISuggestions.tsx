import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface AISuggestionsProps {
  suggestions?: string;
  onAddSuggestion: (suggestion: string) => void;
}

export function AISuggestions({
  suggestions,
  onAddSuggestion,
}: AISuggestionsProps) {
  if (!suggestions) return null;

  const suggestionList = suggestions
    .split("\n")
    .filter((s) => s.trim());

  if (suggestionList.length === 0) return null;

  return (
    <div className="space-y-2 p-4 bg-accent rounded-lg">
      <Label className="text-sm font-medium">
        AI Suggested Follow-ups:
      </Label>
      <div className="space-y-2">
        {suggestionList.map((suggestion, index) => (
          <div
            key={index}
            className="flex items-center justify-between text-sm"
          >
            <span>• {suggestion.trim()}</span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onAddSuggestion(suggestion.trim())}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
