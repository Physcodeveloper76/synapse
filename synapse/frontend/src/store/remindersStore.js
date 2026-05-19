import { create } from 'zustand';
import {
  getReminders,
  createReminder as createReminderApi,
  updateReminder as updateReminderApi,
  deleteReminder as deleteReminderApi,
  completeReminder as completeReminderApi,
} from '../api/remindersApi';

const useRemindersStore = create((set) => ({
  reminders: [],
  isLoading: false,
  error: null,

  fetchReminders: async () => {
    set({ isLoading: true, error: null });
    try {
      const reminders = await getReminders();
      set({ reminders, isLoading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to load reminders', isLoading: false });
    }
  },

  createReminder: async (data) => {
    const reminder = await createReminderApi(data);
    set((state) => ({ reminders: [...state.reminders, reminder] }));
    return reminder;
  },

  updateReminder: async (id, data) => {
    const updated = await updateReminderApi(id, data);
    set((state) => ({
      reminders: state.reminders.map((r) => (r.id === id ? updated : r)),
    }));
    return updated;
  },

  deleteReminder: async (id) => {
    await deleteReminderApi(id);
    set((state) => ({ reminders: state.reminders.filter((r) => r.id !== id) }));
  },

  completeReminder: async (id) => {
    const updated = await completeReminderApi(id);
    set((state) => ({
      reminders: state.reminders.map((r) => (r.id === id ? updated : r)),
    }));
    return updated;
  },

  clearError: () => set({ error: null }),
}));

export default useRemindersStore;
