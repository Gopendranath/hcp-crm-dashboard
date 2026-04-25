import { useState, useEffect } from "react";
import { materialService } from "@/services/api";
import type { Material } from "@/types";
import { toast } from "sonner";

interface UseMaterialsOptions {
  type?: string;
  enabled?: boolean;
}

export function useMaterials(options: UseMaterialsOptions = {}) {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { type, enabled = true } = options;

  useEffect(() => {
    if (!enabled) return;

    const loadMaterials = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await materialService.getMaterials({
          type: type && type !== "all" ? type : undefined,
        });
        setMaterials(data);
      } catch (err) {
        const errorMessage = "Failed to load materials";
        setError(errorMessage);
        toast.error(errorMessage);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadMaterials();
  }, [type, enabled]);

  const refetch = () => {
    if (!enabled) return;
    const loadMaterials = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await materialService.getMaterials({
          type: type && type !== "all" ? type : undefined,
        });
        setMaterials(data);
      } catch (err) {
        const errorMessage = "Failed to load materials";
        setError(errorMessage);
        toast.error(errorMessage);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadMaterials();
  };

  return { materials, loading, error, refetch };
}
