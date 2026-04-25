import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { format } from "date-fns";
import { toast } from "sonner";

import type { RootState, AppDispatch } from "@/store";
import { addMessage, setLoading, setExtractedData, clearChat } from "@/store/chatSlice";
import { chatService, hcpService, interactionService, materialService } from "@/services/api";
import type { Interaction, ChatMessage, HCP } from "@/types";

import { DATE_FORMATS, HCP_SEARCH_MIN_LENGTH, HCP_SEARCH_DEBOUNCE_MS, AI_HIGHLIGHT_DURATION_MS } from "@/constants";

export function useInteractionForm() {
  const dispatch = useDispatch<AppDispatch>();
  const chatEndRef = useRef<HTMLDivElement>(null);

  const chatMessages = useSelector((state: RootState) => state.chat.messages);
  const chatLoading = useSelector((state: RootState) => state.chat.loading);
  const extractedData = useSelector((state: RootState) => state.chat.extractedData);

  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Form state
  const [formData, setFormData] = useState<Partial<Interaction>>({
    hcp_id: "",
    interaction_type: "",
    date: format(new Date(), DATE_FORMATS.API),
    time: format(new Date(), DATE_FORMATS.TIME),
    attendees: [],
    topics_discussed: "",
    materials_shared: [],
    sentiment: "Neutral",
    outcomes: "",
    follow_up_actions: "",
  });

  const [hcpSearch, setHcpSearch] = useState("");
  const [hcpResults, setHcpResults] = useState<HCP[]>([]);
  const [selectedHCP, setSelectedHCP] = useState<HCP | null>(null);
  const [attendeeInput, setAttendeeInput] = useState("");
  const [materialsDialogOpen, setMaterialsDialogOpen] = useState(false);
  const [availableMaterials, setAvailableMaterials] = useState<any[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [aiHighlightedFields, setAiHighlightedFields] = useState<Set<string>>(new Set());

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Sync extracted data to form
  useEffect(() => {
    if (extractedData) {
      const updates: Partial<Interaction> = {};
      const highlighted = new Set<string>();

      const fieldsToSync: (keyof Interaction)[] = [
        "hcp_id",
        "interaction_type",
        "date",
        "time",
        "topics_discussed",
        "materials_shared",
        "sentiment",
        "outcomes",
        "follow_up_actions",
      ];

      fieldsToSync.forEach((field) => {
        if (extractedData[field]) {
          // Handle array fields that might come as arrays from AI or JSON strings from DB
          if (field === "attendees" || field === "materials_shared") {
            if (Array.isArray(extractedData[field])) {
              updates[field] = extractedData[field] as string[];
            } else if (typeof extractedData[field] === 'string') {
              try {
                updates[field] = JSON.parse(extractedData[field]);
              } catch {
                updates[field] = extractedData[field];
              }
            } else {
              updates[field] = extractedData[field];
            }
          } else {
            updates[field] = extractedData[field];
          }
          highlighted.add(field);
        }
      });

      // Handle hcp_name from AI extraction
      if (extractedData.hcp_name && !extractedData.hcp_id) {
        setHcpSearch(extractedData.hcp_name);
        // Search for HCPs matching the name
        hcpService.getHCPs({ search: extractedData.hcp_name }).then((results) => {
          if (results.length > 0) {
            // Select the first matching HCP
            setSelectedHCP(results[0]);
            handleFieldChange("hcp_id", results[0].id);
            highlighted.add("hcp_id");
          }
        }).catch((error) => {
          console.error("Error searching HCP by name:", error);
        });
      }
      // Handle hcp_id from edit_interaction response
      else if (extractedData.hcp_id && !extractedData.hcp_name) {
        hcpService.getHCP(extractedData.hcp_id).then((hcp) => {
          if (hcp) {
            setSelectedHCP(hcp);
            handleFieldChange("hcp_id", hcp.id);
            highlighted.add("hcp_id");
          }
        }).catch((error) => {
          console.error("Error fetching HCP by ID:", error);
        });
      }

      setFormData((prev) => ({ ...prev, ...updates }));
      setAiHighlightedFields(highlighted);
      setHasUnsavedChanges(true);

      if (extractedData.id) {
        setIsEditing(true);
      }

      setTimeout(() => {
        setAiHighlightedFields(new Set());
      }, AI_HIGHLIGHT_DURATION_MS);
    }
  }, [extractedData]);

  // HCP search with debounce
  useEffect(() => {
    const searchHCPs = async () => {
      if (hcpSearch.length >= HCP_SEARCH_MIN_LENGTH) {
        try {
          const results = await hcpService.getHCPs({ search: hcpSearch });
          setHcpResults(results);
        } catch (error) {
          console.error("Error searching HCPs:", error);
        }
      } else {
        setHcpResults([]);
      }
    };
    const timer = setTimeout(searchHCPs, HCP_SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [hcpSearch]);

  // Load materials
  useEffect(() => {
    const loadMaterials = async () => {
      try {
        const materials = await materialService.getMaterials();
        setAvailableMaterials(materials);
      } catch (error) {
        console.error("Error loading materials:", error);
      }
    };
    loadMaterials();
  }, []);

  const handleFieldChange = (field: keyof Interaction, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
    setAiHighlightedFields((prev) => {
      const newSet = new Set(prev);
      newSet.delete(field);
      return newSet;
    });
  };

  const handleHCPSelect = (hcp: HCP) => {
    setSelectedHCP(hcp);
    handleFieldChange("hcp_id", hcp.id);
    setHcpSearch("");
  };

  const handleHCPClear = () => {
    setSelectedHCP(null);
    handleFieldChange("hcp_id", "");
  };

  const handleAddAttendee = () => {
    if (attendeeInput.trim()) {
      const currentAttendees = Array.isArray(formData.attendees) ? formData.attendees : [];
      const newAttendees = [...currentAttendees, attendeeInput.trim()];
      handleFieldChange("attendees", newAttendees);
      setAttendeeInput("");
    }
  };

  const handleRemoveAttendee = (index: number) => {
    const currentAttendees = Array.isArray(formData.attendees) ? formData.attendees : [];
    const newAttendees = [...currentAttendees];
    newAttendees.splice(index, 1);
    handleFieldChange("attendees", newAttendees);
  };

  const handleAddMaterial = (material: any) => {
    if (!selectedMaterials.find((m) => m.id === material.id)) {
      setSelectedMaterials([...selectedMaterials, material]);
      const currentMaterials = Array.isArray(formData.materials_shared) ? formData.materials_shared : [];
      const newMaterials = [...currentMaterials, material];
      handleFieldChange("materials_shared", newMaterials);
    }
  };

  const handleRemoveMaterial = (index: number) => {
    const currentMaterials = Array.isArray(formData.materials_shared) ? formData.materials_shared : [];
    const newMaterials = [...currentMaterials];
    newMaterials.splice(index, 1);
    handleFieldChange("materials_shared", newMaterials);
    setSelectedMaterials(newMaterials);
  };

  const handleSaveInteraction = async () => {
    if (!formData.hcp_id || !formData.interaction_type) {
      toast.error("Please fill in required fields");
      return;
    }

    try {
      if (isEditing && formData.id) {
        await interactionService.updateInteraction(formData.id, formData);
        toast.success("Interaction updated successfully");
      } else {
        const result = await interactionService.createInteraction(formData);
        toast.success("Interaction logged successfully");
        setIsEditing(true);
        setFormData((prev) => ({ ...prev, id: result.id }));
      }
      setHasUnsavedChanges(false);
    } catch (error) {
      toast.error("Failed to save interaction");
      console.error(error);
    }
  };

  const handleClearForm = () => {
    setFormData({
      hcp_id: "",
      interaction_type: "",
      date: format(new Date(), DATE_FORMATS.API),
      time: format(new Date(), DATE_FORMATS.TIME),
      attendees: [],
      topics_discussed: "",
      materials_shared: [],
      sentiment: "Neutral",
      outcomes: "",
      follow_up_actions: "",
    });
    setSelectedHCP(null);
    setSelectedMaterials([]);
    setHasUnsavedChanges(false);
    setIsEditing(false);
    setAiHighlightedFields(new Set());
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: chatInput,
      timestamp: new Date().toISOString(),
    };

    dispatch(addMessage(userMessage));
    setChatInput("");
    dispatch(setLoading(true));

    try {
      const response = await chatService.sendMessage(chatInput, chatMessages, formData.id);

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.reply,
        timestamp: new Date().toISOString(),
        tool_used: response.tool_used,
      };

      dispatch(addMessage(assistantMessage));

      if (response.extracted_data) {
        dispatch(setExtractedData(response.extracted_data));
      }

      if (response.interaction_id) {
        setFormData((prev) => ({ ...prev, id: response.interaction_id }));
        setIsEditing(true);
      }
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, AI service is unavailable. Please fill the form manually.",
        timestamp: new Date().toISOString(),
      };
      dispatch(addMessage(errorMessage));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleClearChat = () => {
    dispatch(clearChat());
    handleClearForm();
  };

  const handleAddSuggestion = (suggestion: string) => {
    const currentActions = formData.follow_up_actions || "";
    const newActions = currentActions
      ? `${currentActions}\n- ${suggestion}`
      : `- ${suggestion}`;
    handleFieldChange("follow_up_actions", newActions);
  };

  const getFieldHighlightClass = (field: string) => {
    return aiHighlightedFields.has(field)
      ? "ring-2 ring-primary ring-offset-2 animate-pulse"
      : "";
  };

  return {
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
    hasUnsavedChanges,
    isEditing,
    aiHighlightedFields,
    chatEndRef,

    // Handlers
    onFieldChange: handleFieldChange,
    onHcpSearchChange: setHcpSearch,
    onHcpSelect: handleHCPSelect,
    onHcpClear: handleHCPClear,
    onAttendeeInputChange: setAttendeeInput,
    onAddAttendee: handleAddAttendee,
    onRemoveAttendee: handleRemoveAttendee,
    onMaterialsDialogOpenChange: setMaterialsDialogOpen,
    onAddMaterial: handleAddMaterial,
    onRemoveMaterial: handleRemoveMaterial,
    onSave: handleSaveInteraction,
    onClear: handleClearForm,
    onChatInputChange: setChatInput,
    onSendMessage: handleSendMessage,
    onClearChat: handleClearChat,
    onAddSuggestion: handleAddSuggestion,
    onRightPanelCollapsedChange: setRightPanelCollapsed,
    getFieldHighlightClass,
  };
}
