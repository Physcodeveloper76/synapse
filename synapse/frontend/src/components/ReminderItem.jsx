import React, { useState } from 'react';
import useRemindersStore from '../store/remindersStore';
import { format, isToday, isTomorrow, isPast } from 'date-fns';
import { addToast } from './NotificationToast';

export default function ReminderItem({ reminder }) {
  const { completeReminder, deleteReminder } = useRemindersStore();
  const [completing, setCompleting] = useState(false);

  const due = new Date(reminder.dueAt);
  const isOverdue = isPast(due) && !reminder.isCompleted;
  const dueSoon   = !reminder.isCompleted && !isOverdue;

  const dueLabel = isToday(due) ? `Today, ${format(due, 'h:mm a')}`
    : isTomorrow(due) ? `Tomorrow, ${format(due, 'h:mm a')}`
    : format(due, 'MMM d, h:mm a');

  const handleComplete = async () => {
    setCompleting(true);
    try {
      const updated = await completeReminder(reminder.id);
      if (updated.chainNextReminderId) {
        addToast('Reminder completed! Next reminder activated 🔗', 'success');
      } else {
        addToast('Reminder completed!', 'success');
      }
    } catch {
      addToast('Failed to complete reminder', 'error');
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border transition-all duration-200
                    ${reminder.isCompleted
                      ? 'bg-white/3 border-white/5 opacity-50'
                      : isOverdue
                      ? 'bg-red-500/5 border-red-500/20 hover:border-red-500/40'
                      : 'glass-hover'
                    }`}>

      {/* Checkbox */}
      <button
        className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center
                    transition-all duration-150 mt-0.5
                    ${reminder.isCompleted
                      ? 'bg-brand-500 border-brand-500'
                      : 'border-gray-500 hover:border-brand-400'
                    }`}
        onClick={handleComplete}
        disabled={reminder.isCompleted || completing}
        title="Mark complete"
      >
        {reminder.isCompleted && (
          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
          </svg>
        )}
        {completing && <div className="w-3 h-3 border border-brand-400 border-t-transparent rounded-full animate-spin" />}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${reminder.isCompleted ? 'line-through text-gray-500' : 'text-white'}`}>
          {reminder.title}
        </p>
        {reminder.description && (
          <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{reminder.description}</p>
        )}

        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          <span className={`text-xs font-medium
                          ${isOverdue ? 'text-red-400' : 'text-gray-500'}`}>
            {isOverdue ? '⚠ Overdue — ' : '🕐 '}{dueLabel}
          </span>

          {/* Recurrence */}
          {reminder.recurrenceRule && (
            <span className="badge bg-brand-500/10 text-brand-400 border border-brand-500/20">
              🔁 Recurring
            </span>
          )}

          {/* Chain indicator */}
          {reminder.chainNextReminderId && (
            <span className="badge bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  title="Has a chained follow-up reminder">
              🔗 Chained
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
