"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import { useEffect } from "react";
import StarterKit from "@tiptap/starter-kit";

interface Properties {
  initialHTML: string;
  onSave: (html: string) => void;
  language: string; // e.g. "ar", "en", etc.
}

export function Editor({ initialHTML, onSave, language }: Properties) {
  const dir = language === "ar" ? "rtl" : "ltr";

  const editor = useEditor({
    content: initialHTML,
    extensions: [StarterKit],
    immediatelyRender: false, // prevents SSR hydration mismatch
    editorProps: { attributes: { dir } },
  });

  // Update the attribute dynamically if the user switches languages
  // while the editor is already mounted.
  useEffect(() => {
    if (editor) {
      editor.setOptions({
        editorProps: { attributes: { dir } },
      });
    }
  }, [editor, dir]);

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
