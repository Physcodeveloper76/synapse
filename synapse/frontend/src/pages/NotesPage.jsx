import React, { useEffect, useState } from 'react';
import useNotesStore from '../store/notesStore';
import NoteCard from '../components/NoteCard';
import NoteEditor from '../components/NoteEditor';
import EnergyTagBadge from '../components/EnergyTagBadge';
import { addToast } from '../components/NotificationToast';
import { createNote as createNoteApi } from '../api/notesApi';

const ENERGY_TAGS = ['high_effort', 'quick_win', 'deep_focus', 'low_effort'];

export default function NotesPage() {
  const { personalNotes, fetchPersonalNotes, updateNote, deleteNote, isLoading } = useNotesStore();
  const [selectedNote, setSelectedNote] = useState(null);
  const [viewMode, setViewMode]         = useState('all'); // 'all' | 'energy'
  const [creating, setCreating]         = useState(false);
  const [newTitle, setNewTitle]         = useState('');

  useEffect(() => {
    fetchPersonalNotes();
  }, [fetchPersonalNotes]);

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const { createNote } = useNotesStore.getState();
      const note = await createNote({ title: newTitle, content: '' });
      setNewTitle('');
      setSelectedNote(note);
      addToast('Note created!', 'success');
    } catch {
      addToast('Failed to create note', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handlePin = async (note) => {
    try {
      await updateNote(note.id, { isPinned: !note.isPinned });
    } catch {
      addToast('Failed to update note', 'error');
    }
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm('Archive this note?')) return;
    try {
      await deleteNote(noteId);
      addToast('Note archived', 'info');
    } catch {
      addToast('Failed to archive note', 'error');
    }
  };

  // Group notes by energy tag
  const notesByEnergy = ENERGY_TAGS.reduce((acc, tag) => {
    acc[tag] = personalNotes.filter((n) => n.energyTag === tag);
    return acc;
  }, {});
  const untagged = personalNotes.filter((n) => !n.energyTag);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-white">📝 My Notes</h1>
          <p className="text-gray-500 text-sm mt-0.5">{personalNotes.length} personal notes</p>
        </div>

        {/* View toggle */}
        <div className="flex bg-surface-700 rounded-xl p-1">
          <button
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                       ${viewMode === 'all' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-white'}`}
            onClick={() => setViewMode('all')}
          >All Notes</button>
          <button
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                       ${viewMode === 'energy' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-white'}`}
            onClick={() => setViewMode('energy')}
          >⚡ By Energy</button>
        </div>
      </div>

      {/* Quick create */}
      <form onSubmit={handleCreateNote} className="flex gap-3 mb-6">
        <input
          id="new-note-title"
          className="input flex-1"
          placeholder="New note title — press Enter to create..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <button id="create-note-btn" type="submit"
                className="btn-primary flex-shrink-0" disabled={creating || !newTitle.trim()}>
          {creating ? '...' : '+ Note'}
        </button>
      </form>

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass h-36 animate-pulse" />
          ))}
        </div>
      )}

      {/* All notes view */}
      {!isLoading && viewMode === 'all' && (
        personalNotes.length === 0 ? (
          <div className="glass p-16 text-center">
            <p className="text-5xl mb-4">📝</p>
            <p className="text-gray-400">No notes yet. Create your first one above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {personalNotes.map((note) => (
              <NoteCard key={note.id} note={note}
                        onClick={setSelectedNote}
                        onDelete={handleDelete}
                        onPin={handlePin} />
            ))}
          </div>
        )
      )}

      {/* Energy view */}
      {!isLoading && viewMode === 'energy' && (
        <div className="space-y-8">
          {ENERGY_TAGS.map((tag) => notesByEnergy[tag].length > 0 && (
            <div key={tag}>
              <div className="flex items-center gap-2 mb-3">
                <EnergyTagBadge tag={tag} size="lg" />
                <span className="text-xs text-gray-600">({notesByEnergy[tag].length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {notesByEnergy[tag].map((note) => (
                  <NoteCard key={note.id} note={note}
                            onClick={setSelectedNote}
                            onDelete={handleDelete}
                            onPin={handlePin} />
                ))}
              </div>
            </div>
          ))}
          {untagged.length > 0 && (
            <div>
              <p className="text-sm text-gray-500 mb-3">Untagged ({untagged.length})</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {untagged.map((note) => (
                  <NoteCard key={note.id} note={note}
                            onClick={setSelectedNote}
                            onDelete={handleDelete}
                            onPin={handlePin} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Note editor */}
      {selectedNote && (
        <NoteEditor
          note={selectedNote}
          onClose={() => setSelectedNote(null)}
          onSaved={(updated) => setSelectedNote(updated)}
        />
      )}
    </div>
  );
}
