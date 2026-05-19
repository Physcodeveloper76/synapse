import React, { useEffect, useState } from 'react';
import useNotesStore from '../store/notesStore';
import { format } from 'date-fns';
import { addToast } from './NotificationToast';

export default function NoteHistoryPanel({ note, onClose }) {
  const { noteHistory, fetchNoteHistory, restoreVersion } = useNotesStore();
  const [isLoading, setIsLoading]   = useState(true);
  const [restoring, setRestoring]   = useState(null);
  const [expanded, setExpanded]     = useState(null);

  useEffect(() => {
    fetchNoteHistory(note.id).finally(() => setIsLoading(false));
  }, [note.id, fetchNoteHistory]);

  const handleRestore = async (versionId) => {
    setRestoring(versionId);
    try {
      await restoreVersion(note.id, versionId);
      addToast('Version restored successfully', 'success');
      onClose();
    } catch {
      addToast('Failed to restore version', 'error');
    } finally {
      setRestoring(null);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-[60] bg-black/40" onClick={onClose} />
      <div className="fixed right-4 top-16 bottom-4 z-[70] w-80
                      glass flex flex-col animate-slide-in-right overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h3 className="font-semibold text-white text-sm">Version History</h3>
          <button className="btn-ghost p-1.5" onClick={onClose}>✕</button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent
                              rounded-full animate-spin mx-auto" />
            </div>
          ) : noteHistory.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">No version history yet</p>
          ) : (
            noteHistory.map((version) => (
              <div key={version.id}
                   className="glass-sm p-3 cursor-pointer hover:bg-white/10 transition-colors"
                   onClick={() => setExpanded(expanded === version.id ? null : version.id)}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-white truncate">
                      {version.changedByDisplayName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(version.changedAt), 'MMM d, h:mm a')}
                    </p>
                  </div>
                  <button
                    className="btn-primary text-xs py-1 px-2.5 flex-shrink-0"
                    onClick={(e) => { e.stopPropagation(); handleRestore(version.id); }}
                    disabled={restoring === version.id}
                  >
                    {restoring === version.id ? '...' : 'Restore'}
                  </button>
                </div>

                {/* Expanded preview */}
                {expanded === version.id && (
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <p className="text-xs text-gray-400 leading-relaxed line-clamp-6 whitespace-pre-wrap">
                      {version.contentSnapshot || 'Empty content'}
                    </p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
