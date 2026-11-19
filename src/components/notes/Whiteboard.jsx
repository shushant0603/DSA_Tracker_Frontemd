import React, { useState } from 'react';
import { Excalidraw } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';

const Whiteboard = ({ initialData, onChange }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        title="Open whiteboard"
      >
        <span aria-hidden="true">✎</span>
        <span>Open whiteboard</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-[100] bg-black/70 p-4">
          <div className="h-full rounded-xl overflow-hidden bg-white relative">
            <button type="button" onClick={() => setOpen(false)} className="absolute right-4 top-4 z-10 btn-secondary">
              Close
            </button>
            <Excalidraw
              initialData={initialData || undefined}
              onChange={(elements, appState, files) => onChange({ elements, appState, files })}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default Whiteboard;
