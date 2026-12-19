"use client";

import { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";

interface Properties {
  initialHTML: string;
  onSave: (html: string) => void;
  language: string; // e.g. "ar", "en", etc.
}

const image_URL_regex = /^https?:\/\/.+\.(png|jpe?g|gif|webp|svg|avif)(\?.*)?$/i;

export function Editor({ initialHTML, onSave, language }: Properties) {
  const rtlLanguages = new Set(["ar", "fa", "he"]);
  const [imageUrl, setImageUrl] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(false);

  const editor = useEditor(
    {
      content: initialHTML,
      extensions: [
        StarterKit,
        Image.configure({
          inline: false,
          allowBase64: true, // keeps SVG data URIs working if needed
        })],
      immediatelyRender: false, // prevents SSR hydration mismatch
      textDirection: rtlLanguages.has(language) ? "rtl" : "ltr", // or "auto"
      editorProps: {
        handlePaste(view, event) {
          const text = event.clipboardData?.getData("text/plain")?.trim();
          if (text && image_URL_regex.test(text)) {
            event.preventDefault();
            view.dispatch(
              view.state.tr.replaceSelectionWith(
                view.state.schema.nodes.image.create({ src: text })
              )
            );
            return true; // tells TipTap we handled the paste
          }
          return false; // normal text paste continues as usual
        },
      }
    },
    [language]
  );

  if (!editor) return null;

  const insertImage = (src: string) => {
    const trimmed = src.trim();
    if (!trimmed) return;

    editor.chain().focus().setImage({ src: trimmed }).run();
    setImageUrl("");
    setShowUrlInput(false);
  };

  return (
    <div>
      <div style={{
        marginBottom: 12, display: "flex", gap: 8, alignItems: "center" }}>
        <button type="button" onClick={() => setShowUrlInput((prev) => !prev)}>
          Add Image URL
        </button>
        <button type="button" onClick={() => onSave(editor.getHTML())}>
          Save
        </button>
      </div>

      {showUrlInput && (
        <div style={{ marginBottom: 12, display: "flex", gap: 8 }}>
          <input
            type="url"
            placeholder="https://example.com"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                insertImage(imageUrl);
              }
            }}
            style={{ flex: 1, padding: "4px 8px" }}
          />
          <button type="button" onClick={() => insertImage(imageUrl)}>
            Insert
          </button>
        </div>
      )}

      <EditorContent editor={editor} />
    </div>
  );
}
