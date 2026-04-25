import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from "lucide-react";

interface AttendeesListProps {
  attendees: string[];
  attendeeInput: string;
  onAttendeeInputChange: (value: string) => void;
  onAddAttendee: () => void;
  onRemoveAttendee: (index: number) => void;
}

export function AttendeesList({
  attendees,
  attendeeInput,
  onAttendeeInputChange,
  onAddAttendee,
  onRemoveAttendee,
}: AttendeesListProps) {
  return (
    <div className="space-y-2">
      <Label>Attendees</Label>
      <div className="flex gap-2">
        <Input
          placeholder="Enter names or search..."
          value={attendeeInput}
          onChange={(e) => onAttendeeInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAddAttendee();
            }
          }}
        />
        <Button
          type="button"
          variant="outline"
          onClick={onAddAttendee}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {attendees.map((attendee, index) => (
          <Badge key={index} variant="secondary" className="gap-1">
            {attendee}
            <button
              onClick={() => onRemoveAttendee(index)}
              className="ml-1 hover:text-destructive"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
}
