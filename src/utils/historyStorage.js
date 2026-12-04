const STORAGE_KEY = "calculator_history_v1";
export const MAX_HISTORY_ITEMS = 50;

export const loadHistory = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.expression === "string" &&
          typeof item.result === "string" &&
          typeof item.timestamp === "string"
      )
      .slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
};

export const saveHistory = (entries) => {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_HISTORY_ITEMS))
    );
  } catch {
    // Ignore storage quota or private browsing failures
  }
};

export const generateEntryId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
