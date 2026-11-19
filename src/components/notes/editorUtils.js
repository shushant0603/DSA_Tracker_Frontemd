import { Extension, Mark, mergeAttributes, Node } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { common, createLowlight } from 'lowlight';
export { DrawingCanvas } from './DrawingCanvasNode';

export const lowlight = createLowlight(common);
export const emptyDocument = { type: 'doc', content: [{ type: 'paragraph' }] };

export const Callout = Node.create({
  name: 'callout', group: 'block', content: 'block+', defining: true,
  parseHTML: () => [{ tag: 'aside[data-callout]' }],
  renderHTML: ({ HTMLAttributes }) => ['aside', mergeAttributes(HTMLAttributes, { 'data-callout': '', class: 'notes-callout' }), 0]
});

export const MathEquation = Node.create({
  name: 'mathEquation', group: 'block', atom: true, draggable: true,
  addAttributes: () => ({ latex: { default: '' } }),
  parseHTML: () => [{ tag: 'div[data-math-equation]' }],
  renderHTML: ({ node, HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes, { 'data-math-equation': '', class: 'notes-math' }), node.attrs.latex || 'Enter equation']
});

export const TextColor = Mark.create({
  name: 'textColor', addAttributes: () => ({ color: { default: null } }),
  parseHTML: () => [{ style: 'color', getAttrs: (element) => ({ color: element.style.color }) }],
  renderHTML: ({ HTMLAttributes }) => ['span', mergeAttributes(HTMLAttributes, { style: `color:${HTMLAttributes.color}` }), 0]
});

const blockControlsKey = new PluginKey('notesBlockControls');
export const BlockControls = Extension.create({
  name: 'notesBlockControls',
  addProseMirrorPlugins() {
    return [new Plugin({
      key: blockControlsKey,
      state: {
        init: (_, state) => DecorationSet.create(state.doc, []),
        apply: (transaction, decorations, _old, state) => transaction.docChanged || transaction.selectionSet
          ? DecorationSet.create(state.doc, (() => { const items = []; state.doc.forEach((node, offset) => { if (node.isBlock) items.push(Decoration.widget(offset, () => {
            const group = document.createElement('span'); group.className = 'notes-block-controls'; group.dataset.blockPos = String(offset);
            group.innerHTML = '<button type="button" class="notes-block-handle" aria-label="Block options" title="Drag or open block menu" draggable="true"><span>⠿</span></button><button type="button" class="notes-block-add" aria-label="Insert block" title="Insert block">+</button>';
            group.querySelector('.notes-block-handle').addEventListener('click', (event) => window.dispatchEvent(new CustomEvent('notes:block-action', { detail: { action: 'menu', pos: Number(group.dataset.blockPos), x: event.clientX, y: event.clientY } })));
            group.querySelector('.notes-block-add').addEventListener('click', (event) => window.dispatchEvent(new CustomEvent('notes:block-action', { detail: { action: 'insert', pos: Number(group.dataset.blockPos) + node.nodeSize, x: event.clientX, y: event.clientY } })));
            group.querySelector('.notes-block-handle').addEventListener('dragstart', (event) => { event.dataTransfer.setData('application/x-notes-block-pos', group.dataset.blockPos); event.dataTransfer.effectAllowed = 'move'; });
            return group;
          }, { side: -1, key: `notes-block-${offset}` })); }); return items; })())
          : decorations
      },
      props: {
        decorations(state) { return this.getState(state); },
        handleDOMEvents: {
          dragover: (_view, event) => { if (event.dataTransfer.types.includes('application/x-notes-block-pos')) { event.preventDefault(); return true; } return false; },
          drop: (view, event) => {
            const source = Number(event.dataTransfer.getData('application/x-notes-block-pos'));
            if (!Number.isFinite(source)) return false;
            const hit = view.posAtCoords({ left: event.clientX, top: event.clientY }); if (!hit) return false;
            let target = 0; view.state.doc.forEach((node, offset) => { if (hit.pos >= offset && hit.pos <= offset + node.nodeSize) target = offset; });
            const node = view.state.doc.nodeAt(source); if (!node || source === target) return false;
            event.preventDefault(); let tr = view.state.tr.delete(source, source + node.nodeSize); if (target > source) target -= node.nodeSize; tr = tr.insert(target, node); view.dispatch(tr); return true;
          }
        }
      }
    })];
  }
});
export const TableBlock = Node.create({
  name: 'table',
  group: 'block',
  content: 'tableRow+',
  isolating: true,
  parseHTML: () => [{ tag: 'table' }],
  renderHTML: ({ HTMLAttributes }) => ['table', mergeAttributes(HTMLAttributes, { class: 'notes-table' }), ['tbody', 0]]
});

export const TableRow = Node.create({
  name: 'tableRow',
  content: '(tableCell | tableHeader)+',
  parseHTML: () => [{ tag: 'tr' }],
  renderHTML: ({ HTMLAttributes }) => ['tr', HTMLAttributes, 0]
});

export const TableCell = Node.create({
  name: 'tableCell',
  content: 'paragraph+',
  isolating: true,
  parseHTML: () => [{ tag: 'td' }],
  renderHTML: ({ HTMLAttributes }) => ['td', HTMLAttributes, 0]
});

export const TableHeader = Node.create({
  name: 'tableHeader',
  content: 'paragraph+',
  isolating: true,
  parseHTML: () => [{ tag: 'th' }],
  renderHTML: ({ HTMLAttributes }) => ['th', HTMLAttributes, 0]
});

export const ImageBlock = Node.create({
  name: 'image',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes: () => ({
    src: { default: null },
    alt: { default: '' },
    title: { default: null }
  }),
  parseHTML: () => [{ tag: 'img[src]' }],
  renderHTML: ({ HTMLAttributes }) => ['img', mergeAttributes(HTMLAttributes, { class: 'notes-image' })]
});

export const slashCommands = [
  { id: 'paragraph', label: 'Paragraph', detail: 'Start writing with plain text', icon: 'T', keywords: 'paragraph plain text' },
  { id: 'heading1', label: 'Heading 1', detail: 'Large section heading', icon: 'H₁', keywords: 'title heading' },
  { id: 'heading2', label: 'Heading 2', detail: 'Medium section heading', icon: 'H₂', keywords: 'heading' },
  { id: 'heading3', label: 'Heading 3', detail: 'Small section heading', icon: 'H₃', keywords: 'heading' },
  { id: 'heading4', label: 'Heading 4', detail: 'Smallest section heading', icon: 'H₄', keywords: 'heading' },
  { id: 'bullet', label: 'Bulleted list', detail: 'Create a simple list', icon: '•', keywords: 'unordered list' },
  { id: 'numbered', label: 'Numbered list', detail: 'Create a numbered list', icon: '1.', keywords: 'ordered list' },
  { id: 'todo', label: 'To-do list', detail: 'Track tasks with checkboxes', icon: '☑', keywords: 'task checklist checkbox' },
  { id: 'toggle', label: 'Toggle', detail: 'Collapsible content block', icon: '▸', keywords: 'toggle disclosure collapse' },
  { id: 'table', label: 'Table', detail: 'Insert a simple editable table', icon: '▦', keywords: 'grid rows columns database' },
  { id: 'image', label: 'Image', detail: 'Embed an image from a URL', icon: '▧', keywords: 'picture photo media' },
  { id: 'quote', label: 'Quote', detail: 'Capture a quotation', icon: '❝', keywords: 'blockquote' },
  { id: 'callout', label: 'Callout', detail: 'Highlight an important note', icon: '💡', keywords: 'callout info warning' },
  { id: 'code', label: 'Code block', detail: 'Write and format code', icon: '</>', keywords: 'programming snippet' },
  { id: 'divider', label: 'Divider', detail: 'Add a horizontal separator', icon: '—', keywords: 'horizontal rule separator' },
  { id: 'drawing', label: 'Drawing Canvas', detail: 'Add an editable Excalidraw canvas', icon: '✎', keywords: 'drawing canvas excalidraw whiteboard' },
  { id: 'math', label: 'Math equation', detail: 'Add a LaTeX equation', icon: '∑', keywords: 'math latex equation formula' },
  { id: 'link', label: 'Link', detail: 'Add a link to selected text', icon: '↗', keywords: 'url hyperlink' },
  { id: 'clear', label: 'Clear formatting', detail: 'Reset this block to plain text', icon: 'Tx', keywords: 'reset formatting' }
];
export const noteTemplates = [
  {
    id: 'concept',
    label: 'DSA concept',
    description: 'Organize an algorithm or data structure',
    title: 'DSA Concept',
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Core idea' }] },
        { type: 'paragraph' },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'How it works' }] },
        { type: 'paragraph' },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Complexity' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Time:  ·  Space: ' }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Example and edge cases' }] },
        { type: 'paragraph' }
      ]
    }
  },
  {
    id: 'problem',
    label: 'Problem solution',
    description: 'Capture an approach and complexity',
    title: 'Problem Solution',
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Problem' }] },
        { type: 'paragraph' },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Approach' }] },
        { type: 'paragraph' },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Complexity' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Time:  ·  Space: ' }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Code and notes' }] },
        { type: 'paragraph' }
      ]
    }
  }
];

export const createTableContent = (rows = 3, columns = 3) => ({
  type: 'table',
  content: Array.from({ length: rows }, (_, rowIndex) => ({
    type: 'tableRow',
    content: Array.from({ length: columns }, () => ({
      type: rowIndex === 0 ? 'tableHeader' : 'tableCell',
      content: [{ type: 'paragraph' }]
    }))
  }))
});

const inlineMarkdown = (node) => {
  if (node.type === 'hardBreak') return '\n';
  if (node.type !== 'text') return '';
  let value = node.text || '';
  (node.marks || []).forEach((mark) => {
    if (mark.type === 'bold') value = `**${value}**`;
    if (mark.type === 'italic') value = `*${value}*`;
    if (mark.type === 'strike') value = `~~${value}~~`;
    if (mark.type === 'code') value = `\`${value}\``;
    if (mark.type === 'link') value = `[${value}](${mark.attrs?.href || ''})`;
  });
  return value;
};

export const nodeMarkdown = (node) => {
  const children = node.content || [];
  const inline = children.map(inlineMarkdown).join('');
  const blocks = () => children.map(nodeMarkdown).filter(Boolean).join('\n\n');
  if (node.type === 'doc') return blocks();
  if (node.type === 'paragraph') return inline;
  if (node.type === 'heading') return `${'#'.repeat(node.attrs?.level || 1)} ${inline}`;
  if (node.type === 'blockquote') return blocks().split('\n').map((line) => `> ${line}`).join('\n');
  if (node.type === 'bulletList') return children.map((item) => `- ${nodeMarkdown(item).replace(/\n/g, '\n  ')}`).join('\n');
  if (node.type === 'orderedList') {
    const start = node.attrs?.start || 1;
    return children.map((item, index) => `${start + index}. ${nodeMarkdown(item).replace(/\n/g, '\n   ')}`).join('\n');
  }
  if (node.type === 'taskList') return children.map((item) => `- [${item.attrs?.checked ? 'x' : ' '}] ${nodeMarkdown(item).replace(/\n/g, '\n  ')}`).join('\n');
  if (node.type === 'table') {
    const rows = children.map((row) => (row.content || []).map(nodeMarkdown));
    const columnCount = Math.max(0, ...rows.map((row) => row.length));
    if (!columnCount) return '';
    const formatRow = (row) => `| ${Array.from({ length: columnCount }, (_, index) => (row[index] || '').replace(/\|/g, '\\|').replace(/\n/g, '<br>')).join(' | ')} |`;
    return [formatRow(rows[0]), `| ${Array(columnCount).fill('---').join(' | ')} |`, ...rows.slice(1).map(formatRow)].join('\n');
  }
  if (node.type === 'image') return `![${node.attrs?.alt || ''}](${node.attrs?.src || ''})`;
  if (node.type === 'listItem' || node.type === 'taskItem') return blocks();
  if (node.type === 'codeBlock') return `\`\`\`\n${children.map((child) => child.text || '').join('')}\n\`\`\``;
  if (node.type === 'horizontalRule') return '---';
  return blocks() || inline;
};
