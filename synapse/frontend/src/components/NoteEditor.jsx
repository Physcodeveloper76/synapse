import React, { useState, useEffect, useRef } from 'react';
import useNotesStore from '../store/notesStore';
import EnergyTagBadge from './EnergyTagBadge';
import NoteHistoryPanel from './NoteHistoryPanel';
import { addToast } from './NotificationToast';

const ENERGY_TAGS = ['high_effort', 'quick_win', 'deep_focus', 'low_effort'];

export default function NoteEditor({ note, onClose, onSaved }) {
  const { updateNote } = useNotesStore();
  const [title,     setTitle]     = useState(note?.title   || '');
  const [content,   setContent]   = useState(note?.content || '');
  const [energyTag, setEnergyTag] = useState(note?.energyTag || '');
  const [isSaving,  setIsSaving]  = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const contentRef = useRef(null);

  useEffect(() => {
    contentRef.current?.focus();
  }, []);

  const handleSave = async () => {
    if (!title.trim()) {
      addToast('Title is required', 'warning');
      return;
    }
    setIsSaving(true);
    try {
      const updated = await updateNote(note.id, {
        title,
        content,
        energyTag: energyTag || null,
      });
      addToast('Note saved', 'success');
      onSaved?.(updated);
    } catch {
      addToast('Failed to save note', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Auto-save on content blur
  const handleBlur = () => {
    if (note && (title !== note.title || content !== note.content)) {
      handleSave();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm animate-fade-in"
           onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-x-4 top-16 bottom-4 z-50 max-w-3xl mx-auto
                      glass flex flex-col animate-slide-up overflow-hidden">

        {/* Toolbar */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-white/10">
          <input
            className="flex-1 bg-transparent text-white font-semibold text-lg
                       focus:outline-none placeholder:text-gray-600"
            placeholder="Note title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="flex items-center gap-2">
            {/* Energy tag selector */}
            <select
              className="input text-xs py-1.5 w-auto"
              value={energyTag}
              onChange={(e) => setEnergyTag(e.target.value)}
            >
              <option value="">No energy tag</option>
              {ENERGY_TAGS.map((t) => (
                <option key={t} value={t}>{t.replace('_', ' ')}</option>
              ))}
            </select>

            <button
              className="btn-ghost text-xs"
              onClick={() => setShowHistory(true)}
              title="View history"
            >
              🕐 History
            </button>

            <button
              className="btn-primary text-xs py-2"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? '...' : 'Save'}
            </button>

            <button className="btn-ghost p-2" onClick={onClose} title="Close">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Energy tag badge display */}
        {energyTag && (
          <div className="px-6 pt-3">
            <EnergyTagBadge tag={energyTag} />
          </div>
        )}

        {/* Content */}
        <textarea
          ref={contentRef}
          className="flex-1 bg-transparent text-gray-300 text-sm leading-relaxed
                     px-6 py-4 resize-none focus:outline-none placeholder:text-gray-600"
          placeholder="Start writing your note..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onBlur={handleBlur}
        />

        {/* Footer */}
        <div className="px-6 py-3 border-t border-white/10 flex items-center justify-between">
          <span className="text-xs text-gray-600">
            {content.length} characters
          </span>
          <span className="text-xs text-gray-600">
            Auto-saves on blur
          </span>
        </div>
      </div>

      {/* History panel */}
      {showHistory && (
        <NoteHistoryPanel
          note={note}
          onClose={() => setShowHistory(false)}
        />
      )}
    </>
  );
}
