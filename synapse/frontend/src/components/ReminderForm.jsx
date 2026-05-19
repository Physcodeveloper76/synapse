import React, { useState } from 'react';
import useRemindersStore from '../store/remindersStore';
import { addToast } from './NotificationToast';
import { format } from 'date-fns';

export default function ReminderForm({ onClose, groupId }) {
  const { createReminder, reminders } = useRemindersStore();
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    dueAt: '',
    recurrenceRule: '',
    chainNextReminderId: '',
    groupId: groupId || '',
    linkedNoteId: '',
  });

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { addToast('Title is required', 'warning'); return; }
    if (!form.dueAt)         { addToast('Due date is required', 'warning'); return; }

    setIsLoading(true);
    try {
      await createReminder({
        title:               form.title,
        description:         form.description || null,
        dueAt:               new Date(form.dueAt).toISOString(),
        recurrenceRule:      form.recurrenceRule || null,
        chainNextReminderId: form.chainNextReminderId || null,
        groupId:             form.groupId || null,
        linkedNoteId:        form.linkedNoteId || null,
      });
      addToast('Reminder created!', 'success');
      onClose();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create reminder', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Available reminders for chaining (not completed)
  const chainableReminders = reminders.filter((r) => !r.isCompleted);

  // Min datetime for the input (now)
  const minDate = format(new Date(), "yyyy-MM-dd'T'HH:mm");

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-x-4 top-24 z-50 max-w-lg mx-auto glass p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-white text-lg">New Reminder</h2>
          <button className="btn-ghost p-1.5" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title *</label>
            <input id="reminder-title" className="input" placeholder="What do you need to do?"
                   value={form.title} onChange={set('title')} required />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none" rows={2} placeholder="Optional details..."
                      value={form.description} onChange={set('description')} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Due Date & Time *</label>
              <input id="reminder-due-at" className="input" type="datetime-local"
                     min={minDate} value={form.dueAt} onChange={set('dueAt')} required />
            </div>

            <div>
              <label className="label">Recurrence Rule</label>
              <select className="input" value={form.recurrenceRule} onChange={set('recurrenceRule')}>
                <option value="">None</option>
                <option value="0 9 * * *">Daily at 9am</option>
                <option value="0 9 * * 1">Every Monday</option>
                <option value="0 9 1 * *">Monthly (1st)</option>
              </select>
            </div>
          </div>

          {/* Chain to another reminder */}
          <div>
            <label className="label">Chain After (Reminder Chaining)</label>
            <select className="input" value={form.chainNextReminderId}
                    onChange={set('chainNextReminderId')}>
              <option value="">No chain</option>
              {chainableReminders.map((r) => (
                <option key={r.id} value={r.id}>{r.title}</option>
              ))}
            </select>
            <p className="text-xs text-gray-600 mt-1">
              When this reminder completes, the selected one activates automatically
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" id="reminder-submit" className="btn-primary flex-1" disabled={isLoading}>
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating...
                </span>
              ) : 'Create Reminder'}
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </>
  );
}
