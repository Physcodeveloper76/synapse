import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useNotesStore from '../store/notesStore';
import useRemindersStore from '../store/remindersStore';
import useGroupsStore from '../store/groupsStore';
import { isToday, isPast } from 'date-fns';
import EnergyTagBadge from '../components/EnergyTagBadge';
import ReminderItem from '../components/ReminderItem';

function StatCard({ label, value, icon, to }) {
  return (
    <Link to={to} className="card-hover flex items-center gap-4">
      <span className="text-3xl">{icon}</span>
      <div>
        <p className="text-2xl font-black" style={{color:'var(--text)'}}>{value}</p>
        <p className="text-xs" style={{color:'var(--text-faint)'}}>{label}</p>
      </div>
    </Link>
  );
}

export default function DashboardPage() {
  const user              = useAuthStore((s) => s.user);
  const { personalNotes, fetchPersonalNotes } = useNotesStore();
  const { reminders, fetchReminders }         = useRemindersStore();
  const { groups, fetchGroups }               = useGroupsStore();

  useEffect(() => {
    fetchPersonalNotes();
    fetchReminders();
    fetchGroups();
  }, [fetchPersonalNotes, fetchReminders, fetchGroups]);

  const pinnedNotes   = personalNotes.filter((n) => n.isPinned).slice(0, 4);
  const overdueCount  = reminders.filter((r) => !r.isCompleted && isPast(new Date(r.dueAt))).length;
  const todayReminders = reminders.filter(
    (r) => !r.isCompleted && isToday(new Date(r.dueAt))
  ).slice(0, 5);

  const hourOfDay = new Date().getHours();
  const greeting  = hourOfDay < 12 ? 'Good morning' : hourOfDay < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-8">
      {/* Hero greeting */}
      <div className="relative glass p-8 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl"
               style={{background:'var(--primary-surface)'}} />
        </div>
        <h1 className="text-3xl font-black relative" style={{color:'var(--text)'}}>
          {greeting}, {user?.displayName?.split(' ')[0]} 👋
        </h1>
        <p className="mt-1 relative" style={{color:'var(--text-muted)'}}>
          Here's your workspace overview
        </p>
        {overdueCount > 0 && (
          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium"
               style={{background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)', color:'#ef4444'}}>
            ⚠ {overdueCount} overdue reminder{overdueCount > 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Personal Notes" value={personalNotes.length} icon="📝" to="/notes" />
        <StatCard label="Active Reminders"
                  value={reminders.filter((r) => !r.isCompleted).length}
                  icon="🔔" to="/reminders" />
        <StatCard label="Groups" value={groups.length} icon="👥" to="/groups" />
        <StatCard label="Pinned Notes" value={pinnedNotes.length} icon="📌" to="/notes" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pinned notes */}
        <div className="glass p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold" style={{color:'var(--text)'}}>📌 Pinned Notes</h2>
            <Link to="/notes" className="text-xs font-medium" style={{color:'var(--primary)'}}>View all →</Link>
          </div>
          {pinnedNotes.length === 0 ? (
            <p className="text-sm py-4 text-center" style={{color:'var(--text-faint)'}}>No pinned notes yet</p>
          ) : (
            <div className="space-y-2">
              {pinnedNotes.map((note) => (
                <Link key={note.id} to="/notes"
                      className="flex items-center gap-3 p-3 rounded-xl transition-colors"
                      onMouseEnter={e=>e.currentTarget.style.background='var(--surface-hover)'} onMouseLeave={e=>e.currentTarget.style.background=''}>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{color:'var(--text)'}}>{note.title}</p>
                    {note.energyTag && <EnergyTagBadge tag={note.energyTag} />}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Today's reminders */}
        <div className="glass p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold" style={{color:'var(--text)'}}>🔔 Today's Reminders</h2>
            <Link to="/reminders" className="text-xs font-medium" style={{color:'var(--primary)'}}>View all →</Link>
          </div>
          {todayReminders.length === 0 ? (
            <p className="text-sm py-4 text-center" style={{color:'var(--text-faint)'}}>All clear for today! 🎉</p>
          ) : (
            <div className="space-y-2">
              {todayReminders.map((r) => <ReminderItem key={r.id} reminder={r} />)}
            </div>
          )}
        </div>
      </div>

      {/* Groups quick access */}
      {groups.length > 0 && (
        <div className="glass p-5">
          <h2 className="font-bold mb-4" style={{color:'var(--text)'}}>👥 Your Groups</h2>
          <div className="flex flex-wrap gap-3">
            {groups.map((g) => (
              <Link key={g.id} to={`/groups/${g.id}`}
                    className="flex items-center gap-2 glass-hover px-4 py-2.5 rounded-xl">
                <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{background:'var(--group-surface)', color:'var(--group)'}}>
                  {g.name[0].toUpperCase()}
                </span>
                <span className="text-sm" style={{color:'var(--text)'}}>{g.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
