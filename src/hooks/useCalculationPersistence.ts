import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import type { Json } from "@/integrations/supabase/types";

interface SavedCalculation {
  id: string;
  tool_name: string;
  tool_category: string;
  calculation_name: string;
  inputs: Record<string, unknown>;
  results: Record<string, unknown>;
  notes: string | null;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

interface UseCalculationPersistenceProps {
  toolName: string;
  toolCategory: string;
}

export const useCalculationPersistence = ({ toolName, toolCategory }: UseCalculationPersistenceProps) => {
  const { user } = useAuth();
  const [savedCalculations, setSavedCalculations] = useState<SavedCalculation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastLoadedInputs, setLastLoadedInputs] = useState<Record<string, unknown> | null>(null);

  const localStorageKey = `calc_${toolName.replace(/\s+/g, "_").toLowerCase()}`;

  const fetchSavedCalculations = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("saved_calculations")
        .select("*")
        .eq("tool_name", toolName)
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      
      setSavedCalculations((data || []) as unknown as SavedCalculation[]);
      
      if (data && data.length > 0) {
        setLastLoadedInputs(data[0].inputs as Record<string, unknown>);
      }
    } catch (error) {
      console.error("Error fetching calculations:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user, toolName]);

  const loadFromLocalStorage = useCallback(() => {
    if (user) return null;
    
    try {
      const stored = localStorage.getItem(localStorageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        setLastLoadedInputs(parsed.inputs);
        return parsed;
      }
    } catch (error) {
      console.error("Error loading from localStorage:", error);
    }
    return null;
  }, [user, localStorageKey]);

  const saveCalculation = async (
    name: string,
    inputs: Record<string, unknown>,
    results: Record<string, unknown>,
    notes?: string
  ) => {
    if (!user) {
      try {
        localStorage.setItem(localStorageKey, JSON.stringify({
          inputs,
          results,
          savedAt: new Date().toISOString(),
        }));
        toast.success("Calculation saved locally");
        return { success: true };
      } catch (error) {
        toast.error("Failed to save calculation");
        return { success: false, error };
      }
    }

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from("saved_calculations")
        .insert({
          user_id: user.id,
          tool_name: toolName,
          tool_category: toolCategory,
          calculation_name: name,
          inputs: inputs as Json,
          results: results as Json,
          notes: notes || null,
        });

      if (error) throw error;

      toast.success("Calculation saved to your account");
      await fetchSavedCalculations();
      return { success: true };
    } catch (error) {
      console.error("Error saving calculation:", error);
      toast.error("Failed to save calculation");
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const updateCalculation = async (
    id: string,
    inputs: Record<string, unknown>,
    results: Record<string, unknown>,
    notes?: string
  ) => {
    if (!user) return { success: false };

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from("saved_calculations")
        .update({
          inputs: inputs as Json,
          results: results as Json,
          notes: notes || null,
        })
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      toast.success("Calculation updated");
      await fetchSavedCalculations();
      return { success: true };
    } catch (error) {
      console.error("Error updating calculation:", error);
      toast.error("Failed to update calculation");
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteCalculation = async (id: string) => {
    if (!user) return { success: false };

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from("saved_calculations")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      toast.success("Calculation deleted");
      await fetchSavedCalculations();
      return { success: true };
    } catch (error) {
      console.error("Error deleting calculation:", error);
      toast.error("Failed to delete calculation");
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = async (id: string, currentStatus: boolean) => {
    if (!user) return { success: false };

    try {
      const { error } = await supabase
        .from("saved_calculations")
        .update({ is_favorite: !currentStatus })
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      await fetchSavedCalculations();
      return { success: true };
    } catch (error) {
      console.error("Error toggling favorite:", error);
      return { success: false, error };
    }
  };

  const logToolUsage = async (action: string, metadata?: Record<string, unknown>) => {
    try {
      await supabase
        .from("tool_usage_logs")
        .insert({
          user_id: user?.id || null,
          tool_name: toolName,
          tool_category: toolCategory,
          action,
          metadata: (metadata || {}) as Json,
          session_id: sessionStorage.getItem("session_id") || crypto.randomUUID(),
        });
    } catch (error) {
      console.error("Error logging tool usage:", error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSavedCalculations();
    } else {
      loadFromLocalStorage();
    }
  }, [user, fetchSavedCalculations, loadFromLocalStorage]);

  useEffect(() => {
    if (!sessionStorage.getItem("session_id")) {
      sessionStorage.setItem("session_id", crypto.randomUUID());
    }
  }, []);

  return {
    savedCalculations,
    isLoading,
    lastLoadedInputs,
    saveCalculation,
    updateCalculation,
    deleteCalculation,
    toggleFavorite,
    logToolUsage,
    fetchSavedCalculations,
    isAuthenticated: !!user,
  };
};
