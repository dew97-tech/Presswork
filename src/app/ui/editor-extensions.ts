import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import { Table, TableHeader } from "@tiptap/extension-table";
import { mergeAttributes, Node } from "@tiptap/react";

/**
 * The editor drops any markup it has no node for. These keep the parts of the
 * article format (see sanitizeArticleHtml) that StarterKit does not know, so
 * opening and saving a post does not strip them.
 */

export type CalloutKind = "highlight-box" | "pro-tip";

declare module "@tiptap/react" {
  interface Commands<ReturnType> {
    callout: {
      /** Wraps the selection, switches the kind, or unwraps the same kind. */
      toggleCallout: (kind: CalloutKind) => ReturnType;
    };
  }
}

export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,

  addAttributes() {
    return {
      kind: {
        default: "highlight-box" satisfies CalloutKind,
        parseHTML: (element) =>
          element.classList.contains("pro-tip") ? "pro-tip" : "highlight-box",
        renderHTML: (attributes) => ({ class: attributes.kind }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "div.highlight-box" }, { tag: "div.pro-tip" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes), 0];
  },

  addCommands() {
    return {
      toggleCallout:
        (kind) =>
        ({ commands, editor }) => {
          if (editor.isActive(this.name, { kind })) {
            return commands.lift(this.name);
          }
          if (editor.isActive(this.name)) {
            return commands.updateAttributes(this.name, { kind });
          }
          return commands.wrapIn(this.name, { kind });
        },
    };
  },
});

export const ArticleTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      comparison: {
        default: true,
        parseHTML: (element) => element.classList.contains("comparison-table"),
        renderHTML: (attributes) =>
          attributes.comparison ? { class: "comparison-table" } : {},
      },
      // New tables are wrapped too, so they scroll on phones.
      wrapped: {
        default: true,
        parseHTML: (element) =>
          element.parentElement?.classList.contains("table-wrapper") ?? false,
        renderHTML: () => ({}),
      },
    };
  },

  renderHTML(props) {
    const table = this.parent?.(props) ?? ["table", 0];
    return props.node.attrs.wrapped
      ? ["div", { class: "table-wrapper" }, table]
      : table;
  },
});

export const ArticleTableHeader = TableHeader.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      scope: { default: null },
    };
  },
});

export const ArticleCodeBlock = CodeBlockLowlight.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      snippet: {
        default: true,
        parseHTML: (element) => element.classList.contains("code-snippet"),
        renderHTML: (attributes) =>
          attributes.snippet ? { class: "code-snippet" } : {},
      },
    };
  },
});
