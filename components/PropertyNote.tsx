"use client";
import { useEffect, useState } from "react";
export function PropertyNote({ id, title }: { id: string; title: string }) {
  const noteKey = "ba-note-" + id;
  const [note, setNote] = useState("");
  const [error, setError] = useState(false);
  useEffect(() => {
    function sync() {
      try {
        setNote(localStorage.getItem(noteKey) || "");
      } catch {
        setError(true);
      }
    }
    function changed(e: StorageEvent) {
      if (e.key === noteKey || e.key === null) sync();
    }
    sync();
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [noteKey]);
  function update(text: string) {
    setNote(text);
    try {
      if (text) localStorage.setItem(noteKey, text);
      else localStorage.removeItem(noteKey);
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <div className="property-note">
      <label>
        Your notes
        <textarea
          rows={2}
          aria-label={"Your notes on " + title}
          maxLength={1000}
          placeholder="What would you like to check?"
          value={note}
          onChange={(e) => update(e.target.value)}
        />
      </label>
      {note && <button onClick={() => update("")}>Clear note</button>}
      {error && (
        <p role="status">Cannot access saved notes. Changes are temporary.</p>
      )}
    </div>
  );
}
