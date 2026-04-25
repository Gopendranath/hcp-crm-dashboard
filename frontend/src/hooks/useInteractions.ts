import { useState, useEffect } from "react";
import { interactionService } from "@/services/api";
import type { Interaction } from "@/types";
import { toast } from "sonner";

interface UseInteractionsOptions {
  interaction_type?: string;
  date?: string;
  hcp_id?: string;
  enabled?: boolean;
}

export function useInteractions(options: UseInteractionsOptions = {}) {
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { interaction_type, date, hcp_id, enabled = true } = options;

  useEffect(() => {
    if (!enabled) return;

    const loadInteractions = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await interactionService.getInteractions({
          interaction_type: interaction_type && interaction_type !== "all" ? interaction_type : undefined,
          date: date || undefined,
          hcp_id: hcp_id && hcp_id !== "all" ? hcp_id : undefined,
        });
        setInteractions(data);
      } catch (err) {
        const errorMessage = "Failed to load interactions";
        setError(errorMessage);
        toast.error(errorMessage);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadInteractions();
  }, [interaction_type, date, hcp_id, enabled]);

  const refetch = () => {
    if (!enabled) return;
    const loadInteractions = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await interactionService.getInteractions({
          interaction_type: interaction_type && interaction_type !== "all" ? interaction_type : undefined,
          date: date || undefined,
          hcp_id: hcp_id && hcp_id !== "all" ? hcp_id : undefined,
        });
        setInteractions(data);
      } catch (err) {
        const errorMessage = "Failed to load interactions";
        setError(errorMessage);
        toast.error(errorMessage);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadInteractions();
  };

  return { interactions, loading, error, refetch };
}
