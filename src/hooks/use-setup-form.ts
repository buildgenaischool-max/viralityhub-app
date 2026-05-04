import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  computeCost,
  computeScore,
  DEFAULT_FORM,
  getMissingRequired,
  getTier,
  getValidationErrors,
  STORAGE_KEY,
  type SetupForm,
} from "@/data/setup";

function loadFromStorage(): SetupForm | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SetupForm> & {
      pastScripts?: string | string[];
    };
    // Legacy drafts stored pastScripts as a single string; split on blank lines.
    if (typeof parsed.pastScripts === "string") {
      const text = parsed.pastScripts;
      parsed.pastScripts = text
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return { ...DEFAULT_FORM, ...(parsed as Partial<SetupForm>) };
  } catch {
    return null;
  }
}

function saveToStorage(form: SetupForm) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
  } catch {
    /* quota exceeded — ignore */
  }
}

type Options = {
  initialForm?: SetupForm;
  initialHasSaved?: boolean;
  /** Async persistence — defaults to localStorage-only. */
  onSave?: (form: SetupForm) => Promise<void> | void;
};

export function useSetupForm(opts: Options = {}) {
  const {
    initialForm,
    initialHasSaved = false,
    onSave,
  } = opts;

  const [form, setForm] = useState<SetupForm>(initialForm ?? DEFAULT_FORM);
  const [hydrated, setHydrated] = useState(Boolean(initialForm));
  const [hadSavedProfile, setHadSavedProfile] = useState(initialHasSaved);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  // Hydrate from localStorage on mount only when no DB form was supplied.
  useEffect(() => {
    if (initialForm) return;
    const saved = loadFromStorage();
    if (saved) {
      setForm(saved);
      setHadSavedProfile(true);
    }
    setHydrated(true);
  }, [initialForm]);

  // Debounced auto-save to localStorage (always, as a draft cache)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!hydrated) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveToStorage(form), 400);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [form, hydrated]);

  const update = useCallback(
    <K extends keyof SetupForm>(
      key: K,
      value: SetupForm[K] | ((prev: SetupForm[K]) => SetupForm[K]),
    ) => {
      setForm((prev) => ({
        ...prev,
        [key]:
          typeof value === "function"
            ? (value as (p: SetupForm[K]) => SetupForm[K])(prev[key])
            : value,
      }));
      setDirty(true);
    },
    [],
  );

  const patch = useCallback((patchObj: Partial<SetupForm>) => {
    setForm((prev) => ({ ...prev, ...patchObj }));
    setDirty(true);
  }, []);

  const reset = useCallback(() => {
    setForm(DEFAULT_FORM);
    setDirty(true);
  }, []);

  const save = useCallback(async () => {
    setSaving(true);
    try {
      saveToStorage(form);
      if (onSave) await onSave(form);
      setHadSavedProfile(true);
      setDirty(false);
    } finally {
      setSaving(false);
    }
  }, [form, onSave]);

  const { percent } = useMemo(() => computeScore(form), [form]);
  const tier = useMemo(() => getTier(percent), [percent]);
  const cost = useMemo(() => computeCost(form), [form]);
  const missing = useMemo(() => getMissingRequired(form), [form]);
  const validationErrors = useMemo(() => getValidationErrors(form), [form]);
  const canSave = missing.length === 0 && validationErrors.length === 0;

  const isFirstTime = hydrated && !hadSavedProfile;

  return {
    form,
    update,
    patch,
    reset,
    save,
    saving,
    hydrated,
    dirty,
    percent,
    tier,
    cost,
    missing,
    validationErrors,
    canSave,
    isFirstTime,
  };
}
