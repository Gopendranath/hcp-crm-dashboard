import type { Interaction, HCP } from "@/types";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { HCPSelector } from "./HCPSelector";
import { DateTimePicker } from "./DateTimePicker";
import { AttendeesList } from "./AttendeesList";
import { MaterialsSelector } from "./MaterialsSelector";
import { SentimentSelector } from "./SentimentSelector";
import { AISuggestions } from "./AISuggestions";
import { FormTextArea } from "./FormTextArea";
import { INTERACTION_TYPE_OPTIONS } from "@/constants";

interface InteractionFormProps {
  formData: Partial<Interaction>;
  onFieldChange: (field: keyof Interaction, value: any) => void;
  hcpSearch: string;
  onHcpSearchChange: (value: string) => void;
  hcpResults: HCP[];
  selectedHCP: HCP | null;
  onHcpSelect: (hcp: HCP) => void;
  onHcpClear: () => void;
  attendeeInput: string;
  onAttendeeInputChange: (value: string) => void;
  onAddAttendee: () => void;
  onRemoveAttendee: (index: number) => void;
  materialsDialogOpen: boolean;
  onMaterialsDialogOpenChange: (open: boolean) => void;
  availableMaterials: any[];
  selectedMaterials: any[];
  onAddMaterial: (material: any) => void;
  onRemoveMaterial: (index: number) => void;
  onSave: () => void;
  onClear: () => void;
  extractedData?: any;
  onAddSuggestion: (suggestion: string) => void;
  getFieldHighlightClass: (field: string) => string;
}

export function InteractionForm({
  formData,
  onFieldChange,
  hcpSearch,
  onHcpSearchChange,
  hcpResults,
  selectedHCP,
  onHcpSelect,
  onHcpClear,
  attendeeInput,
  onAttendeeInputChange,
  onAddAttendee,
  onRemoveAttendee,
  materialsDialogOpen,
  onMaterialsDialogOpenChange,
  availableMaterials,
  selectedMaterials,
  onAddMaterial,
  onRemoveMaterial,
  onSave,
  onClear,
  extractedData,
  onAddSuggestion,
  getFieldHighlightClass,
}: InteractionFormProps) {
  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-semibold">Log HCP Interaction</h2>

      {/* Row 1: HCP Name & Interaction Type */}
      <div className="grid grid-cols-2 gap-4">
        <HCPSelector
          hcpSearch={hcpSearch}
          onHcpSearchChange={onHcpSearchChange}
          hcpResults={hcpResults}
          selectedHCP={selectedHCP}
          onHcpSelect={onHcpSelect}
          onHcpClear={onHcpClear}
          highlightClass={getFieldHighlightClass("hcp_id")}
        />

        <div className="space-y-2">
          <Label>
            Interaction Type <span className="text-destructive">*</span>
          </Label>
          <Select
            value={formData.interaction_type}
            onValueChange={(value) => onFieldChange("interaction_type", value)}
          >
            <SelectTrigger className={getFieldHighlightClass("interaction_type")}>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {INTERACTION_TYPE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Row 2: Date & Time */}
      <DateTimePicker
        date={formData.date}
        onDateChange={(date) => onFieldChange("date", date)}
        time={formData.time}
        onTimeChange={(time) => onFieldChange("time", time)}
        dateHighlightClass={getFieldHighlightClass("date")}
      />

      {/* Attendees */}
      <AttendeesList
        attendees={Array.isArray(formData.attendees) ? formData.attendees : []}
        attendeeInput={attendeeInput}
        onAttendeeInputChange={onAttendeeInputChange}
        onAddAttendee={onAddAttendee}
        onRemoveAttendee={onRemoveAttendee}
      />

      {/* Topics Discussed */}
      <FormTextArea
        label="Topics Discussed"
        value={formData.topics_discussed}
        onChange={(value) => onFieldChange("topics_discussed", value)}
        placeholder="Enter key discussion points..."
        rows={3}
        showCharCount={true}
        highlightClass={getFieldHighlightClass("topics_discussed")}
        showVoiceNote={true}
      />

      {/* Materials Shared */}
      <MaterialsSelector
        materialsDialogOpen={materialsDialogOpen}
        onMaterialsDialogOpenChange={onMaterialsDialogOpenChange}
        availableMaterials={availableMaterials}
        selectedMaterials={selectedMaterials}
        onAddMaterial={onAddMaterial}
        onRemoveMaterial={onRemoveMaterial}
        formDataMaterials={Array.isArray(formData.materials_shared) ? formData.materials_shared : []}
      />

      {/* Sentiment */}
      <SentimentSelector
        value={formData.sentiment}
        onChange={(value) => onFieldChange("sentiment", value)}
        highlightClass={getFieldHighlightClass("sentiment")}
      />

      {/* Outcomes */}
      <FormTextArea
        label="Outcomes"
        value={formData.outcomes}
        onChange={(value) => onFieldChange("outcomes", value)}
        placeholder="Key outcomes or agreements..."
        rows={3}
        showCharCount={true}
        highlightClass={getFieldHighlightClass("outcomes")}
      />

      {/* Follow-up Actions */}
      <FormTextArea
        label="Follow-up Actions"
        value={formData.follow_up_actions}
        onChange={(value) => onFieldChange("follow_up_actions", value)}
        placeholder="Enter next steps or tasks..."
        rows={3}
        showCharCount={true}
        highlightClass={getFieldHighlightClass("follow_up_actions")}
      />

      {/* AI Suggested Follow-ups */}
      <AISuggestions
        suggestions={extractedData?.ai_suggested_followups}
        onAddSuggestion={onAddSuggestion}
      />

      {/* Form Action Buttons */}
      <div className="flex gap-4 pt-4">
        <Button
          onClick={onSave}
          className="flex-1"
          disabled={!formData.hcp_id || !formData.interaction_type}
        >
          {formData.id ? "Update Interaction" : "Save Interaction"}
        </Button>
        <Button
          variant="outline"
          onClick={onClear}
          className="flex-1"
        >
          Clear Form
        </Button>
      </div>
    </div>
  );
}
