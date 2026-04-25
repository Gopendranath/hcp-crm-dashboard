import { Label } from "@/components/ui/label";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { SENTIMENT_OPTIONS } from "@/constants";

interface SentimentSelectorProps {
  value?: string;
  onChange: (value: string) => void;
  highlightClass?: string;
}

export function SentimentSelector({
  value,
  onChange,
  highlightClass = "",
}: SentimentSelectorProps) {
  return (
    <div className="space-y-2">
      <Label>Observed/Inferred HCP Sentiment</Label>
      <RadioGroup
        value={value}
        onValueChange={onChange}
        className={highlightClass}
      >
        {SENTIMENT_OPTIONS.map((option) => (
          <div key={option.value} className="flex items-center space-x-2">
            <RadioGroupItem value={option.value} id={option.value.toLowerCase()} />
            <Label htmlFor={option.value.toLowerCase()} className="cursor-pointer">
              {option.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
}
