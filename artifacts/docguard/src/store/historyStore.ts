import type { AnalysisResult } from "@/types";

const STORAGE_KEY = "docguard_history";

export const historyStore = {
  saveResult: (result: AnalysisResult): void => {
    const results = historyStore.getAllResults();
    const index = results.findIndex((r) => r.id === result.id);
    if (index !== -1) {
      results[index] = result;
    } else {
      results.unshift(result);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
  },

  getResult: (id: string): AnalysisResult | null => {
    const results = historyStore.getAllResults();
    return results.find((r) => r.id === id) || null;
  },

  getAllResults: (): AnalysisResult[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  deleteResult: (id: string): void => {
    const results = historyStore.getAllResults().filter((r) => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
  },

  clearAll: (): void => {
    localStorage.removeItem(STORAGE_KEY);
  },
};
