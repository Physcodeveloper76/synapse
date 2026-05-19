import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import useGroupsStore from '../store/groupsStore';
import useNotesStore from '../store/notesStore';
import useAuthStore from '../store/authStore';
import NoteCard from '../components/NoteCard';
import NoteEditor from '../components/NoteEditor';
import ActivityFeed from '../components/ActivityFeed';
import ReminderForm from '../components/ReminderForm';
import { addToast } from '../components/NotificationToast';
import { createNote as createNoteApi } from '../api/notesApi';

export default function GroupPage() {
  const { id: groupId } = useParams();
  const user = useAuthStore((s) => s.user);
  const { currentGroup, members, loadGroupDetail, inviteMember, removeMember } = useGroupsStore();
  const { groupNotes, fetchGroupNotes, updateNote, deleteNote } = useNotesStore();
  const [selectedNote, setSelectedNote] = useState(null);
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole]   = useState('editor');
  const [creatingNote, setCreatingNote] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');

  useEffect(() => {
    loadGroupDetail(groupId);
    fetchGroupNotes(groupId);
  }, [groupId, loadGroupDetail, fetchGroupNotes]);

  const myRole = members.find((m) => m.userId === user?.userId)?.role || 'viewer';
  const isOwner  = myRole === 'owner';
  const canEdit  = myRole === 'owner' || myRole === 'editor';
  const notes    = groupNotes[groupId] || [];

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!newNoteTitle.trim()) return;
    setCreatingNote(true);
    try {
      const { createNote } = useNotesStore.getState();
      const note = await createNote({ title: newNoteTitle, content: '', groupId });
      setNewNoteTitle('');
      setSelectedNote(note);
      addToast('Note created!', 'success');
    } catch {
      addToast('Failed to create note', 'error');
    } finally {
      setCreatingNote(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      await inviteMember(groupId, { email: inviteEmail, role: inviteRole });
      addToast(`${inviteEmail} invited as ${inviteRole}`, 'success');
      setShowInvite(false);
      setInviteEmail('');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to invite member', 'error');
    }
  };

  const handleRemoveMember = async (userId, name) => {
    if (!window.confirm(`Remove ${name} from the group?`)) return;
    try {
      await removeMember(groupId, userId);
      addToast(`${name} removed`, 'info');
    } catch {
      addToast('Failed to remove member', 'error');
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Main content */}
      <div className="flex-1 overflow-y-auto px-6 py-6 min-w-0">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-white">
              {currentGroup?.name || 'Loading...'}
            </h1>
            {currentGroup?.description && (
              <p className="text-gray-500 text-sm mt-0.5">{currentGroup.description}</p>
            )}
            <p className="text-xs text-gray-600 mt-1">{members.length} member{members.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="flex items-center gap-2">
            {canEdit && (
              <button className="btn-secondary text-xs"
                      onClick={() => setShowReminderForm(true)}>
                + Reminder
              </button>
            )}
            {isOwner && (
              <button className="btn-primary text-xs"
                      onClick={() => setShowInvite(true)}>
                + Invite
              </button>
            )}
          </div>
        </div>

        {/* Role badge */}
        <div className="flex items-center gap-2 mb-4">
          <span className={`badge border text-xs
            ${myRole === 'owner'  ? 'bg-brand-500/10 text-brand-300 border-brand-500/30' :
              myRole === 'editor' ? 'bg-green-500/10 text-green-300 border-green-500/30' :
                                   'bg-gray-500/10 text-gray-400 border-gray-500/30'}`}>
            {myRole}
          </span>
          {!canEdit && (
            <span className="text-xs text-gray-500">View-only access</span>
          )}
        </div>

        {/* Quick note create (editors/owners only) */}
        {canEdit && (
          <form onSubmit={handleCreateNote} className="flex gap-3 mb-6">
            <input className="input flex-1"
                   placeholder="New note title for this group..."
                   value={newNoteTitle}
                   onChange={(e) => setNewNoteTitle(e.target.value)} />
            <button type="submit" className="btn-primary flex-shrink-0"
                    disabled={creatingNote || !newNoteTitle.trim()}>
              {creatingNote ? '...' : '+ Note'}
            </button>
          </form>
        )}

        {/* Notes grid */}
        {notes.length === 0 ? (
          <div className="glass p-12 text-center">
            <p className="text-4xl mb-3">📝</p>
            <p className="text-gray-400 text-sm">No notes in this group yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {notes.map((note) => (
              <NoteCard key={note.id} note={note}
                        onClick={canEdit ? setSelectedNote : () => {}}
                        onDelete={canEdit ? (id) => deleteNote(id) : () => {}}
                        onPin={canEdit ? (n) => updateNote(n.id, { isPinned: !n.isPinned }) : () => {}} />
            ))}
          </div>
        )}

        {/* Members section */}
        <div className="mt-8 glass p-5">
          <h2 className="font-bold text-white mb-3 text-sm">👥 Members</h2>
          <div className="space-y-2">
            {members.map((m) => (
              <div key={m.userId} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center
                                justify-center text-white text-xs font-bold flex-shrink-0">
                  {m.displayName?.[0]?.toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{m.displayName}</p>
                  <p className="text-xs text-gray-500">{m.email}</p>
                </div>
                <span className={`badge text-xs
                  ${m.role === 'owner'  ? 'bg-brand-500/20 text-brand-300' :
                    m.role === 'editor' ? 'bg-green-500/20 text-green-300' :
                                         'bg-gray-500/20 text-gray-400'}`}>
                  {m.role}
                </span>
                {isOwner && m.userId !== user?.userId && (
                  <button
                    className="btn-ghost p-1.5 text-red-400 hover:text-red-300"
                    onClick={() => handleRemoveMember(m.userId, m.displayName)}
                    title="Remove member">✕</button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity feed sidebar */}
      <div className="w-64 flex-shrink-0 border-l border-white/10 bg-surface-800/50 overflow-y-auto">
        <ActivityFeed groupId={groupId} />
      </div>

      {/* Modals */}
      {selectedNote && (
        <NoteEditor note={selectedNote}
                    onClose={() => setSelectedNote(null)}
                    onSaved={(u) => setSelectedNote(u)} />
      )}
      {showReminderForm && (
        <ReminderForm groupId={groupId} onClose={() => setShowReminderForm(false)} />
      )}

      {/* Invite modal */}
      {showInvite && (
        <>
          <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
               onClick={() => setShowInvite(false)} />
          <div className="fixed inset-x-4 top-32 z-50 max-w-sm mx-auto glass p-6 animate-slide-up">
            <h3 className="font-bold text-white mb-4">Invite Member</h3>
            <form onSubmit={handleInvite} className="space-y-3">
              <input className="input" type="email" placeholder="Email address"
                     value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required />
              <select className="input" value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value)}>
                <option value="editor">Editor</option>
                <option value="viewer">Viewer</option>
              </select>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1">Send Invite</button>
                <button type="button" className="btn-secondary"
                        onClick={() => setShowInvite(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
