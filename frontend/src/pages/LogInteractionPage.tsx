import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, Mic, Plus, ChevronLeft } from "lucide-react";
import { format } from "date-fns";

import { useInteractionForm } from "@/hooks/useInteractionForm";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

import { AIChatPanel } from "@/components/log-interaction/AIChatPanel";
import { UnsavedChangesDialog } from "@/components/log-interaction/UnsavedChangesDialog";
import { PanelExpandButton } from "@/components/log-interaction/PanelExpandButton";

export function LogInteractionPage() {
  const navigate = useNavigate();
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);

  const {
    // State
    formData,
    hcpSearch,
    hcpResults,
    selectedHCP,
    attendeeInput,
    materialsDialogOpen,
    availableMaterials,
    selectedMaterials,
    chatInput,
    chatMessages,
    chatLoading,
    extractedData,
    rightPanelCollapsed,
    isEditing,
    chatEndRef,

    // Handlers
    onFieldChange: handleFieldChange,
    onHcpSearchChange: setHcpSearch,
    onHcpSelect: handleHCPSelect,
    onHcpClear: handleHCPClear,
    onAttendeeInputChange: setAttendeeInput,
    onAddAttendee: handleAddAttendee,
    onRemoveAttendee: handleRemoveAttendee,
    onMaterialsDialogOpenChange,
    onAddMaterial: handleAddMaterial,
    onRemoveMaterial: handleRemoveMaterial,
    onSave: handleSaveInteraction,
    onClear: handleClearForm,
    onChatInputChange: setChatInput,
    onSendMessage: handleSendMessage,
    onClearChat: handleClearChat,
    onAddSuggestion: handleAddSuggestion,
    onRightPanelCollapsedChange,
    getFieldHighlightClass,
  } = useInteractionForm();

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Left Panel - Form */}
      <div
        className={`flex flex-col overflow-y-auto border-r border-border bg-background ${
          rightPanelCollapsed ? "w-full" : "w-[60%]"
        }`}
      >
        <div className="p-6 space-y-6">
          <h2 className="text-2xl font-semibold">Log HCP Interaction</h2>

          {/* Row 1: HCP Name & Interaction Type */}
          <div className="grid grid-cols-2 gap-4">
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
                        setHcpSearch(e.target.value);
                        handleHCPClear();
                      }}
                      className={`pl-9 ${getFieldHighlightClass("hcp_id")}`}
                    />
                    {selectedHCP && (
                      <button
                        onClick={() => {
                          handleHCPClear();
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0" align="start">
                  <Command>
                    <CommandList>
                      <CommandEmpty>No HCPs found.</CommandEmpty>
                      <CommandGroup>
                        {hcpResults.map((hcp) => (
                          <CommandItem
                            key={hcp.id}
                            onSelect={() => handleHCPSelect(hcp)}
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

            <div className="space-y-2">
              <Label>
                Interaction Type <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.interaction_type}
                onValueChange={(value) =>
                  handleFieldChange("interaction_type", value)
                }
              >
                <SelectTrigger className={getFieldHighlightClass("interaction_type")}>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Meeting">Meeting</SelectItem>
                  <SelectItem value="Call">Call</SelectItem>
                  <SelectItem value="Email">Email</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 2: Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={`w-full justify-start text-left font-normal ${getFieldHighlightClass(
                      "date"
                    )}`}
                  >
                    {formData.date
                      ? format(new Date(formData.date), "dd-MM-yyyy")
                      : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={
                      formData.date ? new Date(formData.date) : undefined
                    }
                    onSelect={(date) => {
                      if (date) {
                        handleFieldChange(
                          "date",
                          format(date, "yyyy-MM-dd")
                        );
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
                value={formData.time}
                onChange={(e) => handleFieldChange("time", e.target.value)}
              />
            </div>
          </div>

          {/* Attendees */}
          <div className="space-y-2">
            <Label>Attendees</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Enter names or search..."
                value={attendeeInput}
                onChange={(e) => setAttendeeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddAttendee();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddAttendee}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {Array.isArray(formData.attendees) && formData.attendees.map((attendee: string, index: number) => (
                <Badge key={index} variant="secondary" className="gap-1">
                  {attendee}
                  <button
                    onClick={() => handleRemoveAttendee(index)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          {/* Topics Discussed */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>Topics Discussed</Label>
              <span className="text-xs text-muted-foreground">
                {formData.topics_discussed?.length || 0} characters
              </span>
            </div>
            <div className="relative">
              <Textarea
                rows={3}
                placeholder="Enter key discussion points..."
                value={formData.topics_discussed}
                onChange={(e) =>
                  handleFieldChange("topics_discussed", e.target.value)
                }
                className={getFieldHighlightClass("topics_discussed")}
              />
              <button
                className="absolute right-2 bottom-2 text-muted-foreground hover:text-foreground"
                title="Summarize from Voice Note - Requires Consent"
              >
                <Mic className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Materials Shared */}
          <div className="space-y-2">
            <Label>Materials Shared</Label>
            <Dialog open={materialsDialogOpen} onOpenChange={onMaterialsDialogOpenChange}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full">
                  <Search className="h-4 w-4 mr-2" />
                  Search/Add Materials
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Select Materials</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 max-h-[400px] overflow-y-auto">
                  {availableMaterials.map((material) => (
                    <div
                      key={material.id}
                      className="flex items-center justify-between p-3 border rounded"
                    >
                      <span>{material.name}</span>
                      <Button
                        size="sm"
                        onClick={() => handleAddMaterial(material)}
                        disabled={selectedMaterials.find(
                          (m) => m.id === material.id
                        )}
                      >
                        {selectedMaterials.find((m) => m.id === material.id)
                          ? "Added"
                          : "Add"}
                      </Button>
                    </div>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
            <div className="space-y-2">
              {Array.isArray(formData.materials_shared) && formData.materials_shared.map((material: any, index: number) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 border rounded"
                >
                  <span className="text-sm">{material.name}</span>
                  <button
                    onClick={() => handleRemoveMaterial(index)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Sentiment */}
          <div className="space-y-2">
            <Label>Observed/Inferred HCP Sentiment</Label>
            <RadioGroup
              value={formData.sentiment}
              onValueChange={(value) =>
                handleFieldChange("sentiment", value)
              }
              className={getFieldHighlightClass("sentiment")}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Positive" id="positive" />
                <Label htmlFor="positive" className="cursor-pointer">
                  😊 Positive
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Neutral" id="neutral" />
                <Label htmlFor="neutral" className="cursor-pointer">
                  ○ Neutral
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Negative" id="negative" />
                <Label htmlFor="negative" className="cursor-pointer">
                  ☹ Negative
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Outcomes */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>Outcomes</Label>
              <span className="text-xs text-muted-foreground">
                {formData.outcomes?.length || 0} characters
              </span>
            </div>
            <Textarea
              rows={3}
              placeholder="Key outcomes or agreements..."
              value={formData.outcomes}
              onChange={(e) => handleFieldChange("outcomes", e.target.value)}
              className={getFieldHighlightClass("outcomes")}
            />
          </div>

          {/* Follow-up Actions */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>Follow-up Actions</Label>
              <span className="text-xs text-muted-foreground">
                {formData.follow_up_actions?.length || 0} characters
              </span>
            </div>
            <Textarea
              rows={3}
              placeholder="Enter next steps or tasks..."
              value={formData.follow_up_actions}
              onChange={(e) =>
                handleFieldChange("follow_up_actions", e.target.value)
              }
              className={getFieldHighlightClass("follow_up_actions")}
            />
          </div>

          {/* AI Suggested Follow-ups */}
          {extractedData?.ai_suggested_followups && (
            <div className="space-y-2 p-4 bg-accent rounded-lg">
              <Label className="text-sm font-medium">
                AI Suggested Follow-ups:
              </Label>
              <div className="space-y-2">
                {extractedData.ai_suggested_followups
                  .split("\n")
                  .filter((s) => s.trim())
                  .map((suggestion, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between text-sm"
                    >
                      <span>• {suggestion.trim()}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleAddSuggestion(suggestion.trim())}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Form Action Buttons */}
          <div className="flex gap-4 pt-4">
            <Button
              onClick={handleSaveInteraction}
              className="flex-1"
              disabled={!formData.hcp_id || !formData.interaction_type}
            >
              {isEditing ? "Update Interaction" : "Save Interaction"}
            </Button>
            <Button
              variant="outline"
              onClick={handleClearForm}
              className="flex-1"
            >
              Clear Form
            </Button>
          </div>
        </div>
      </div>

      {/* Panel Divider */}
      {!rightPanelCollapsed && (
        <button
          onClick={() => onRightPanelCollapsedChange(true)}
          className="w-1 hover:w-2 transition-all bg-border hover:bg-primary/20 cursor-col-resize"
        >
          <div className="h-full flex items-center justify-center">
            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
          </div>
        </button>
      )}

      {/* Right Panel - AI Chat */}
      {!rightPanelCollapsed && (
        <AIChatPanel
          messages={chatMessages}
          loading={chatLoading}
          input={chatInput}
          onInputChange={setChatInput}
          onSend={handleSendMessage}
          onClear={handleClearChat}
          chatEndRef={chatEndRef}
        />
      )}

      {/* Expand button when collapsed */}
      {rightPanelCollapsed && (
        <PanelExpandButton onClick={() => onRightPanelCollapsedChange(false)} />
      )}

      {/* Unsaved Changes Dialog */}
      <UnsavedChangesDialog
        open={showUnsavedDialog}
        onOpenChange={setShowUnsavedDialog}
        onConfirm={() => {
          setShowUnsavedDialog(false);
          handleClearForm();
          navigate("/dashboard");
        }}
      />
    </div>
  );
}
