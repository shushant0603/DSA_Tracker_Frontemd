import React, { useState } from 'react';
import { NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import { Node, mergeAttributes } from '@tiptap/core';
import { Excalidraw } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';

const DrawingCanvasView = ({ node, updateAttributes, selected }) => {
  const [expanded, setExpanded] = useState(false);
  const scene = node.attrs.scene || undefined;
  const saveScene = (elements, appState, files) => updateAttributes({ scene: { elements, appState, files } });
  return <NodeViewWrapper className="my-4" contentEditable={false}>
    {!expanded && <div className={`overflow-hidden rounded-xl border ${selected ? 'border-primary-500' : 'border-slate-300 dark:border-slate-700'} bg-white`}>
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 text-sm dark:border-slate-700"><strong>Drawing canvas</strong><button type="button" onClick={() => setExpanded(true)} className="rounded-md px-2 py-1 text-xs hover:bg-slate-100 dark:hover:bg-slate-800">Expand</button></div>
      <div className="h-72"><Excalidraw initialData={scene} onChange={saveScene} /></div>
    </div>}
    {expanded && <div className="fixed inset-0 z-[100] bg-black/70 p-4"><div className="relative h-full overflow-hidden rounded-xl bg-white"><button type="button" onClick={() => setExpanded(false)} className="absolute right-4 top-4 z-10 rounded-md bg-white px-3 py-2 text-sm shadow">Close</button><Excalidraw initialData={scene} onChange={saveScene} /></div></div>}
  </NodeViewWrapper>;
};

export const DrawingCanvas = Node.create({
  name: 'drawingCanvas', group: 'block', atom: true, draggable: true,
  addAttributes: () => ({ scene: { default: null } }),
  parseHTML: () => [{ tag: 'div[data-drawing-canvas]' }],
  renderHTML: ({ HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes, { 'data-drawing-canvas': '' })],
  addNodeView: () => ReactNodeViewRenderer(DrawingCanvasView)
});
