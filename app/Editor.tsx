"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

interface Properties {
  initialHTML: string;
  onSave: (html: string) => void;
  language: string; // e.g. "ar", "en", etc.
}

export function Editor({ initialHTML, onSave, language }: Properties) {
  const rtlLanguages = new Set(["ar", "fa", "he"]);

  const editor = useEditor(
    {
      content: initialHTML,
      extensions: [StarterKit],
      immediatelyRender: false, // prevents SSR hydration mismatch
      textDirection: rtlLanguages.has(language) ? "rtl" : "ltr" // or "auto"
    },
    [language]
  );

  if (!editor) return null;
  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <button onClick={() => onSave(editor.getHTML())}>Save</button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
