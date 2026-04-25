import type { HCP } from "@/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Search, X } from "lucide-react";

interface HCPSelectorProps {
  hcpSearch: string;
  onHcpSearchChange: (value: string) => void;
  hcpResults: HCP[];
  selectedHCP: HCP | null;
  onHcpSelect: (hcp: HCP) => void;
  onHcpClear: () => void;
  highlightClass?: string;
}

export function HCPSelector({
  hcpSearch,
  onHcpSearchChange,
  hcpResults,
  selectedHCP,
  onHcpSelect,
  onHcpClear,
  highlightClass = "",
}: HCPSelectorProps) {
  return (
    <div className="space-y-2">
      <Label>
        HCP Name <span className="text-destructive">*</span>
      </Label>
      <Popover open={hcpSearch.length > 0} onOpenChange={() => {}}>
        <PopoverTrigger asChild>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search or select HCP..."
              value={selectedHCP ? selectedHCP.name : hcpSearch}
              onChange={(e) => {
                onHcpSearchChange(e.target.value);
                if (selectedHCP) onHcpClear();
              }}
              className={`pl-9 ${highlightClass}`}
            />
            {selectedHCP && (
              <button
                onClick={onHcpClear}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-75 p-0" align="start">
          <Command>
            <CommandList>
              <CommandEmpty>No HCPs found.</CommandEmpty>
              <CommandGroup>
                {hcpResults.map((hcp) => (
                  <CommandItem
                    key={hcp.id}
                    onSelect={() => onHcpSelect(hcp)}
                  >
                    <span className="font-medium">{hcp.name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
