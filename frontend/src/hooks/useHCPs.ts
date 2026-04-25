import { useState, useEffect } from "react";
import { hcpService } from "@/services/api";
import type { HCP } from "@/types";
import { toast } from "sonner";

interface UseHCPsOptions {
  search?: string;
  specialization?: string;
  enabled?: boolean;
}

export function useHCPs(options: UseHCPsOptions = {}) {
  const [hcps, setHcps] = useState<HCP[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { search, specialization, enabled = true } = options;

  useEffect(() => {
    if (!enabled) return;

    const loadHCPs = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await hcpService.getHCPs({
          search: search || undefined,
          specialization: specialization && specialization !== "all" ? specialization : undefined,
        });
        setHcps(data);
      } catch (err) {
        const errorMessage = "Failed to load HCPs";
        setError(errorMessage);
        toast.error(errorMessage);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadHCPs();
  }, [search, specialization, enabled]);

  const refetch = () => {
    if (!enabled) return;
    const loadHCPs = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await hcpService.getHCPs({
          search: search || undefined,
          specialization: specialization && specialization !== "all" ? specialization : undefined,
        });
        setHcps(data);
      } catch (err) {
        const errorMessage = "Failed to load HCPs";
        setError(errorMessage);
        toast.error(errorMessage);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadHCPs();
  };

  return { hcps, loading, error, refetch };
}
