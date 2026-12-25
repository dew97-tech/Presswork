"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Link as TipTapLink } from "@tiptap/extension-link";
import { TableRow, TableCell } from "@tiptap/extension-table";
import { Highlight } from "@tiptap/extension-highlight";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Typography } from "@tiptap/extension-typography";
import { TaskList } from "@tiptap/extension-task-list";
import { TaskItem } from "@tiptap/extension-task-item";
import { createLowlight, common } from "lowlight";
import {
  ArrowUUpLeft,
  ArrowUUpRight,
  Code,
  Columns,
  HighlighterCircle,
  Lightbulb,
  LinkSimple,
  ListBullets,
  ListChecks,
  ListNumbers,
  Minus,
  Paragraph,
  Plus,
  Quotes,
  Rows,
  Star,
  Table as TableIcon,
  TextB,
  TextHOne,
  TextHThree,
  TextHTwo,
  TextItalic,
  TextStrikethrough,
  Trash,
} from "@phosphor-icons/react";
import {
  ArticleCodeBlock,
  ArticleTable,
  ArticleTableHeader,
  Callout,
} from "@/app/ui/editor-extensions";
import { Dialog } from "@/components/ui/dialog";
import { useState } from "react";

const lowlight = createLowlight(common);

function ToolbarButton({
  onClick,
  isActive = false,
  disabled = false,
  title,
  children,
}: {
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      className={`flex size-8 pointer-coarse:size-10 shrink-0 items-center justify-center rounded transition-colors disabled:pointer-events-none disabled:opacity-30 ${
        isActive
          ? "bg-brand text-on-brand"
          : "text-ink-muted hover:bg-hover hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

interface TiptapEditorProps {
  content: string;
  onChange: (html: string) => void;
}

export default function TiptapEditor({ content, onChange }: TiptapEditorProps) {
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [showTableMenu, setShowTableMenu] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      Placeholder.configure({
        placeholder: "Write the post, or paste HTML",
      }),
      Typography,
      Highlight.configure({
        multicolor: false,
      }),
      Callout,
      ArticleTable.configure({
        resizable: true,
      }),
      TableRow,
      ArticleTableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      TipTapLink.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "underline underline-offset-4",
        },
      }),
      ArticleCodeBlock.configure({
        lowlight,
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose min-h-[450px] p-4 md:p-6",
      },
    },
  });

  if (!editor) {
    return null;
  }

  const openLinkDialog = () => {
    setLinkUrl(editor.getAttributes("link").href ?? "");
    setLinkOpen(true);
  };

  const removeLink = () => {
    setLinkOpen(false);
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
  };

  const saveLink = () => {
    const url = linkUrl.trim();
    if (!url) {
      removeLink();
      return;
    }
    setLinkOpen(false);
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const insertTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    setShowTableMenu(false);
  };

  const menuItem =
    "flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[0.9375rem] text-ink transition-colors hover:bg-hover";

  return (
    <div className="rounded-lg bg-panel">
      <Dialog
        open={linkOpen}
        onOpenChange={setLinkOpen}
        size="sm"
        title={editor.isActive("link") ? "Edit link" : "Add link"}
        footer={
          <>
            {editor.isActive("link") ? (
              <button type="button" className="btn btn-danger" onClick={removeLink}>
                Remove link
              </button>
            ) : null}
            <button type="button" className="btn btn-primary" onClick={saveLink}>
              Save link
            </button>
          </>
        }
      >
        <label htmlFor="editor-link-url" className="label">
          Link URL
        </label>
        <input
          id="editor-link-url"
          type="url"
          value={linkUrl}
          onChange={(event) => setLinkUrl(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            // The editor sits inside the post form, so Enter must not submit it.
            event.preventDefault();
            saveLink();
          }}
          placeholder="https://example.com/page"
          spellCheck={false}
          className="field mt-1.5"
        />
      </Dialog>
      <div className="flex items-center justify-between border-b border-rule px-3 py-2">
        <div className="segmented">
          <button
            type="button"
            onClick={() => setActiveTab("write")}
            aria-pressed={activeTab === "write"}
          >
            Write
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            aria-pressed={activeTab === "preview"}
          >
            Preview
          </button>
        </div>

        <div className="text-sm text-ink-faint">
          {editor.getText().trim().split(/\s+/).filter(Boolean).length} words
        </div>
      </div>

      {activeTab === "write" ? (
        <>
          <div className="sticky top-14 z-20 lg:top-0 flex flex-wrap items-center gap-1 border-b border-rule bg-ground p-2">
            <div className="flex items-center gap-0.5 border-r border-rule pr-1">
              <ToolbarButton
                onClick={() => editor.chain().focus().setParagraph().run()}
                isActive={editor.isActive("paragraph")}
                title="Paragraph"
              >
                <Paragraph size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                isActive={editor.isActive("heading", { level: 1 })}
                title="Heading 1"
              >
                <TextHOne size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                isActive={editor.isActive("heading", { level: 2 })}
                title="Heading 2"
              >
                <TextHTwo size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                isActive={editor.isActive("heading", { level: 3 })}
                title="Heading 3"
              >
                <TextHThree size={16} aria-hidden="true" />
              </ToolbarButton>
            </div>

            <div className="flex items-center gap-0.5 border-r border-rule px-1">
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBold().run()}
                isActive={editor.isActive("bold")}
                title="Bold (Ctrl+B)"
              >
                <TextB size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleItalic().run()}
                isActive={editor.isActive("italic")}
                title="Italic (Ctrl+I)"
              >
                <TextItalic size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleStrike().run()}
                isActive={editor.isActive("strike")}
                title="Strikethrough"
              >
                <TextStrikethrough size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHighlight().run()}
                isActive={editor.isActive("highlight")}
                title="Highlight"
              >
                <HighlighterCircle size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleCode().run()}
                isActive={editor.isActive("code")}
                title="Inline code"
              >
                <Code size={16} aria-hidden="true" />
              </ToolbarButton>
            </div>

            <div className="flex items-center gap-0.5 border-r border-rule px-1">
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                isActive={editor.isActive("bulletList")}
                title="Bullet list"
              >
                <ListBullets size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                isActive={editor.isActive("orderedList")}
                title="Numbered list"
              >
                <ListNumbers size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleTaskList().run()}
                isActive={editor.isActive("taskList")}
                title="Checklist"
              >
                <ListChecks size={16} aria-hidden="true" />
              </ToolbarButton>
            </div>

            <div className="flex items-center gap-0.5 border-r border-rule px-1">
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                isActive={editor.isActive("blockquote")}
                title="Quote"
              >
                <Quotes size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleCallout("highlight-box").run()}
                isActive={editor.isActive("callout", { kind: "highlight-box" })}
                title="Key takeaway box"
              >
                <Star size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleCallout("pro-tip").run()}
                isActive={editor.isActive("callout", { kind: "pro-tip" })}
                title="Tip box"
              >
                <Lightbulb size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                isActive={editor.isActive("codeBlock")}
                title="Code block"
              >
                <Code size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().setHorizontalRule().run()}
                title="Divider"
              >
                <Minus size={16} aria-hidden="true" />
              </ToolbarButton>
            </div>

            <div className="relative flex items-center border-r border-rule px-1">
              <ToolbarButton
                onClick={() => setShowTableMenu((prev) => !prev)}
                isActive={editor.isActive("table") || showTableMenu}
                title="Table tools"
              >
                <TableIcon size={16} />
              </ToolbarButton>

              {showTableMenu && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowTableMenu(false)}
                  />
                  <div className="absolute left-0 top-full z-50 mt-2 w-56 rounded-lg border border-rule bg-popover p-2">
                    {!editor.isActive("table") ? (
                      <div className="space-y-2 p-1">
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={insertTable}
                          className={menuItem}
                        >
                          <Plus size={14} aria-hidden="true" />
                          <span>Insert 3x3 table</span>
                        </button>
                        <p className="px-1 text-sm leading-relaxed text-ink-faint">
                          Adds a table with a header row.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <p className="px-2 py-1 text-sm text-ink-faint">
                          Table
                        </p>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            editor.chain().focus().addColumnAfter().run();
                            setShowTableMenu(false);
                          }}
                          className={menuItem}
                        >
                          <Columns size={14} aria-hidden="true" />
                          <span>Add column</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            editor.chain().focus().addRowAfter().run();
                            setShowTableMenu(false);
                          }}
                          className={menuItem}
                        >
                          <Rows size={14} aria-hidden="true" />
                          <span>Add row</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            editor.chain().focus().deleteColumn().run();
                            setShowTableMenu(false);
                          }}
                          className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[0.9375rem] text-danger transition-colors hover:bg-danger/10"
                        >
                          <Trash size={14} aria-hidden="true" />
                          <span>Delete column</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            editor.chain().focus().deleteRow().run();
                            setShowTableMenu(false);
                          }}
                          className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[0.9375rem] text-danger transition-colors hover:bg-danger/10"
                        >
                          <Trash size={14} aria-hidden="true" />
                          <span>Delete row</span>
                        </button>
                        <div className="mt-1 border-t border-rule pt-1">
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              editor.chain().focus().deleteTable().run();
                              setShowTableMenu(false);
                            }}
                            className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[0.9375rem] text-danger transition-colors hover:bg-danger/10"
                          >
                            <Trash size={14} aria-hidden="true" />
                            <span>Delete table</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-0.5 border-r border-rule px-1">
              <ToolbarButton onClick={openLinkDialog} isActive={editor.isActive("link")} title="Link">
                <LinkSimple size={16} aria-hidden="true" />
              </ToolbarButton>
            </div>

            <div className="ml-auto flex items-center gap-0.5 pl-1">
              <ToolbarButton
                onClick={() => editor.chain().focus().undo().run()}
                disabled={!editor.can().undo()}
                title="Undo (Ctrl+Z)"
              >
                <ArrowUUpLeft size={16} aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().redo().run()}
                disabled={!editor.can().redo()}
                title="Redo (Ctrl+Y)"
              >
                <ArrowUUpRight size={16} aria-hidden="true" />
              </ToolbarButton>
            </div>
          </div>

          <EditorContent editor={editor} />
        </>
      ) : (
        <div className="mx-auto max-w-3xl p-6 md:p-10">
          {editor.getHTML() ? (
            <div
              className="prose"
              dangerouslySetInnerHTML={{ __html: editor.getHTML() }}
            />
          ) : (
            <p className="text-ink-faint">Nothing written yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
