import { create } from 'zustand';
import {
  getPersonalNotes,
  createNote as createNoteApi,
  updateNote as updateNoteApi,
  deleteNote as deleteNoteApi,
  getNoteHistory as getNoteHistoryApi,
  restoreNoteVersion as restoreNoteVersionApi,
} from '../api/notesApi';
import { getGroupNotes } from '../api/groupsApi';

const useNotesStore = create((set, get) => ({
  personalNotes: [],
  groupNotes: {},  // { [groupId]: notes[] }
  noteHistory: [], // versions for currently viewed note
  isLoading: false,
  error: null,

  fetchPersonalNotes: async () => {
    set({ isLoading: true, error: null });
    try {
      const notes = await getPersonalNotes();
      set({ personalNotes: notes, isLoading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to load notes', isLoading: false });
    }
  },

  fetchGroupNotes: async (groupId) => {
    set({ isLoading: true, error: null });
    try {
      const notes = await getGroupNotes(groupId);
      set((state) => ({
        groupNotes: { ...state.groupNotes, [groupId]: notes },
        isLoading: false,
      }));
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to load group notes', isLoading: false });
    }
  },

  createNote: async (data) => {
    const note = await createNoteApi(data);
    if (note.groupId) {
      set((state) => ({
        groupNotes: {
          ...state.groupNotes,
          [note.groupId]: [note, ...(state.groupNotes[note.groupId] || [])],
        },
      }));
    } else {
      set((state) => ({ personalNotes: [note, ...state.personalNotes] }));
    }
    return note;
  },

  updateNote: async (id, data) => {
    const updated = await updateNoteApi(id, data);
    const update = (notes) => notes.map((n) => (n.id === id ? updated : n));
    set((state) => {
      const groupNotes = { ...state.groupNotes };
      if (updated.groupId && groupNotes[updated.groupId]) {
        groupNotes[updated.groupId] = update(groupNotes[updated.groupId]);
      }
      return {
        personalNotes: update(state.personalNotes),
        groupNotes,
      };
    });
    return updated;
  },

  deleteNote: async (id) => {
    await deleteNoteApi(id);
    set((state) => ({
      personalNotes: state.personalNotes.filter((n) => n.id !== id),
      groupNotes: Object.fromEntries(
        Object.entries(state.groupNotes).map(([k, v]) => [k, v.filter((n) => n.id !== id)])
      ),
    }));
  },

  fetchNoteHistory: async (noteId) => {
    const history = await getNoteHistoryApi(noteId);
    set({ noteHistory: history });
    return history;
  },

  restoreVersion: async (noteId, versionId) => {
    const restored = await restoreNoteVersionApi(noteId, versionId);
    return restored;
  },

  clearError: () => set({ error: null }),
}));

export default useNotesStore;
