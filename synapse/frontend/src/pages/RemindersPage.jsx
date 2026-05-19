import React, { useEffect, useState } from 'react';
import useRemindersStore from '../store/remindersStore';
import ReminderItem from '../components/ReminderItem';
import ReminderForm from '../components/ReminderForm';
import { isPast } from 'date-fns';

export default function RemindersPage() {
  const { reminders, fetchReminders, isLoading } = useRemindersStore();
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter]     = useState('active');

  useEffect(() => { fetchReminders(); }, [fetchReminders]);

  const overdueCount   = reminders.filter((r) => !r.isCompleted && isPast(new Date(r.dueAt))).length;
  const activeCount    = reminders.filter((r) => !r.isCompleted && !isPast(new Date(r.dueAt))).length;
  const completedCount = reminders.filter((r) => r.isCompleted).length;

  const filtered = reminders.filter((r) => {
    if (filter === 'active')    return !r.isCompleted && !isPast(new Date(r.dueAt));
    if (filter === 'overdue')   return !r.isCompleted && isPast(new Date(r.dueAt));
    if (filter === 'completed') return r.isCompleted;
    return true;
  });

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-white">🔔 Reminders</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {activeCount} active
            {overdueCount > 0 && <span className="text-red-400"> · {overdueCount} overdue</span>}
          </p>
        </div>
        <button id="new-reminder-btn" className="btn-primary" onClick={() => setShowForm(true)}>
          + Reminder
        </button>
      </div>

      <div className="flex bg-surface-700 rounded-xl p-1 mb-6">
        {[
          { key: 'active',    label: `Active (${activeCount})` },
          { key: 'overdue',   label: `Overdue (${overdueCount})`, red: overdueCount > 0 },
          { key: 'completed', label: `Done (${completedCount})` },
        ].map(({ key, label, red }) => (
          <button key={key}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all
                       ${filter === key
                         ? red ? 'bg-red-600 text-white' : 'bg-brand-600 text-white'
                         : red ? 'text-red-400 hover:text-red-300' : 'text-gray-400 hover:text-white'}`}
            onClick={() => setFilter(key)}>
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <div key={i} className="glass h-16 animate-pulse rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass p-16 text-center">
          <p className="text-4xl mb-4">{filter === 'completed' ? '✅' : '🔔'}</p>
          <p className="text-gray-400 text-sm">
            {filter === 'active' && "No active reminders. You're all caught up!"}
            {filter === 'overdue' && 'No overdue reminders 🎉'}
            {filter === 'completed' && 'No completed reminders yet'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => <ReminderItem key={r.id} reminder={r} />)}
        </div>
      )}

      {showForm && <ReminderForm onClose={() => setShowForm(false)} />}
    </div>
  );
}
