import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mic } from "lucide-react";

interface FormTextAreaProps {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  showCharCount?: boolean;
  highlightClass?: string;
  showVoiceNote?: boolean;
}

export function FormTextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  showCharCount = false,
  highlightClass = "",
  showVoiceNote = false,
}: FormTextAreaProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <Label>{label}</Label>
        {showCharCount && (
          <span className="text-xs text-muted-foreground">
            {value?.length || 0} characters
          </span>
        )}
      </div>
      <div className="relative">
        <Textarea
          rows={rows}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={highlightClass}
        />
        {showVoiceNote && (
          <button
            className="absolute right-2 bottom-2 text-muted-foreground hover:text-foreground"
            title="Summarize from Voice Note - Requires Consent"
          >
            <Mic className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
