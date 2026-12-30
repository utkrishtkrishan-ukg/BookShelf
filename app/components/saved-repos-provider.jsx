"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "good-repo:saved-repositories:v1";
const SavedReposContext = createContext(null);

function parseSavedRepos(value) {
  const parsed = JSON.parse(value || "[]");
  if (!Array.isArray(parsed)) {
    throw new Error("Saved repositories have an invalid format.");
  }
  return parsed.filter(
    (repo) =>
      repo &&
      typeof repo.full_name === "string" &&
      typeof repo.html_url === "string",
  );
}

export function SavedReposProvider({ children }) {
  const [savedRepos, setSavedRepos] = useState([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    try {
      setSavedRepos(parseSavedRepos(window.localStorage.getItem(STORAGE_KEY)));
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? error.message
          : "Saved repositories could not be loaded.",
      );
    } finally {
      setReady(true);
    }

    const syncSavedRepos = (event) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        setSavedRepos(parseSavedRepos(event.newValue));
        setStorageError("");
      } catch {
        setStorageError(
          "Saved repositories changed in another tab but could not be read.",
        );
      }
    };
    window.addEventListener("storage", syncSavedRepos);
    return () => window.removeEventListener("storage", syncSavedRepos);
  }, []);

  const saveRepo = useCallback(
    (repository) => {
      const next = [
        repository,
        ...savedRepos.filter((item) => item.full_name !== repository.full_name),
      ];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSavedRepos(next);
      setStorageError("");
    },
    [savedRepos],
  );

  const removeRepo = useCallback(
    (fullName) => {
      const next = savedRepos.filter((item) => item.full_name !== fullName);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSavedRepos(next);
      setStorageError("");
    },
    [savedRepos],
  );

  const value = useMemo(
    () => ({
      savedRepos,
      ready,
      storageError,
      saveRepo,
      removeRepo,
      isSaved: (fullName) =>
        savedRepos.some((repository) => repository.full_name === fullName),
    }),
    [ready, removeRepo, saveRepo, savedRepos, storageError],
  );

  return (
    <SavedReposContext.Provider value={value}>
      {children}
    </SavedReposContext.Provider>
  );
}

export function useSavedRepos() {
  const context = useContext(SavedReposContext);
  if (!context) {
    throw new Error("useSavedRepos must be used inside SavedReposProvider.");
  }
  return context;
}
