import { ChevronRight } from "lucide-react";

interface PanelExpandButtonProps {
  onClick: () => void;
}

export function PanelExpandButton({ onClick }: PanelExpandButtonProps) {
  return (
    <button
      onClick={onClick}
      className="absolute right-0 top-1/2 -translate-y-1/2 bg-primary text-primary-foreground p-2 rounded-l-lg hover:bg-primary/90"
    >
      <ChevronRight className="h-4 w-4" />
    </button>
  );
}
