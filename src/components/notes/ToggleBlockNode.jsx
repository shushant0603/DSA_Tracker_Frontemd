import React, { useState } from 'react';
import { mergeAttributes, Node } from '@tiptap/core';
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import { ChevronDown, ChevronRight } from 'lucide-react';

const ToggleView = ({ node, updateAttributes }) => {
  const [open, setOpen] = useState(true);
  return (
    <NodeViewWrapper className="notes-toggle my-3">
      <div className="flex items-center gap-2">
        <button type="button" aria-label={open ? 'Collapse toggle' : 'Expand toggle'} onClick={() => setOpen((value) => !value)} className="rounded p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700">
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        <input aria-label="Toggle title" value={node.attrs.label} onChange={(event) => updateAttributes({ label: event.target.value })} className="min-w-0 flex-1 bg-transparent font-semibold text-slate-800 outline-none dark:text-slate-100" placeholder="Toggle title" />
      </div>
      <NodeViewContent className={`notes-toggle-content ml-7 border-l border-slate-300 pl-3 dark:border-slate-700 ${open ? '' : 'hidden'}`} />
    </NodeViewWrapper>
  );
};

const ToggleBlock = Node.create({
  name: 'toggleBlock', group: 'block', content: 'block+', defining: true,
  addAttributes: () => ({ label: { default: 'Toggle' } }),
  parseHTML: () => [{ tag: 'details[data-toggle-block]', contentElement: '.notes-toggle-content', getAttrs: (element) => ({ label: element.getAttribute('data-label') || element.querySelector('summary')?.textContent || 'Toggle' }) }],
  renderHTML: ({ HTMLAttributes, node }) => ['details', mergeAttributes(HTMLAttributes, { 'data-toggle-block': '', 'data-label': node.attrs.label, class: 'notes-toggle' }), ['summary', {}, node.attrs.label], ['div', { class: 'notes-toggle-content' }, 0]],
  addNodeView: () => ReactNodeViewRenderer(ToggleView)
});

export default ToggleBlock;
