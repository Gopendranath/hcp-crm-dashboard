import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { DATE_FORMATS } from "@/constants";

interface DateTimePickerProps {
  date?: string;
  onDateChange: (date: string) => void;
  time?: string;
  onTimeChange: (time: string) => void;
  dateHighlightClass?: string;
}

export function DateTimePicker({
  date,
  onDateChange,
  time,
  onTimeChange,
  dateHighlightClass = "",
}: DateTimePickerProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>Date</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={`w-full justify-start text-left font-normal ${dateHighlightClass}`}
            >
              {date
                ? format(new Date(date), DATE_FORMATS.DISPLAY)
                : "Pick a date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={date ? new Date(date) : undefined}
              onSelect={(date) => {
                if (date) {
                  onDateChange(format(date, DATE_FORMATS.API));
                }
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-2">
        <Label>Time</Label>
        <Input
          type="time"
          value={time}
          onChange={(e) => onTimeChange(e.target.value)}
        />
      </div>
    </div>
  );
}
