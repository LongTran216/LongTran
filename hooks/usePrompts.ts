import { useState, useEffect, useCallback } from 'react';

export const usePrompts = (storageKey: string, defaultPrompts: string[]) => {
  const [prompts, setPrompts] = useState<string[]>([]);

  useEffect(() => {
    try {
      const storedPrompts = window.localStorage.getItem(storageKey);
      if (storedPrompts) {
        setPrompts(JSON.parse(storedPrompts));
      } else {
        setPrompts(defaultPrompts);
        window.localStorage.setItem(storageKey, JSON.stringify(defaultPrompts));
      }
    } catch (error) {
      console.error("Error accessing localStorage:", error);
      setPrompts(defaultPrompts);
    }
  }, [storageKey, defaultPrompts]);

  const updateStorage = (newPrompts: string[]) => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(newPrompts));
    } catch (error) {
        console.error("Error writing to localStorage:", error);
    }
  };

  const addPrompt = useCallback((prompt: string) => {
    if (prompt && !prompts.includes(prompt)) {
      const newPrompts = [...prompts, prompt];
      setPrompts(newPrompts);
      updateStorage(newPrompts);
    }
  }, [prompts, storageKey]);

  const updatePrompt = useCallback((index: number, newPrompt: string) => {
    if (newPrompt && index >= 0 && index < prompts.length) {
      const newPrompts = [...prompts];
      newPrompts[index] = newPrompt;
      setPrompts(newPrompts);
      updateStorage(newPrompts);
    }
  }, [prompts, storageKey]);

  const deletePrompt = useCallback((index: number) => {
    if (index >= 0 && index < prompts.length) {
      const newPrompts = prompts.filter((_, i) => i !== index);
      setPrompts(newPrompts);
      updateStorage(newPrompts);
    }
  }, [prompts, storageKey]);

  return { prompts, addPrompt, updatePrompt, deletePrompt };
};
