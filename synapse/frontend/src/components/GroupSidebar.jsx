import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useGroupsStore from '../store/groupsStore';
import { addToast } from './NotificationToast';

export default function GroupSidebar({ currentGroupId }) {
  const { groups, fetchGroups, createGroup, isLoading } = useGroupsStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const handleNewGroup = async () => {
    const name = window.prompt('Group name:');
    if (!name?.trim()) return;
    try {
      const group = await createGroup({ name });
      addToast(`Group "${group.name}" created!`, 'success');
      navigate(`/groups/${group.id}`);
    } catch {
      addToast('Failed to create group', 'error');
    }
  };

  return (
    <aside className="w-56 flex-shrink-0 flex flex-col gap-1">
      {/* Header */}
      <div className="flex items-center justify-between px-3 mb-2">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Groups</span>
        <button
          className="btn-ghost p-1 text-brand-400 hover:text-brand-300"
          onClick={handleNewGroup}
          title="New group"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {isLoading ? (
        <div className="px-3 py-2">
          <div className="h-4 bg-white/5 rounded animate-pulse" />
        </div>
      ) : groups.length === 0 ? (
        <p className="text-xs text-gray-600 px-3 py-2">No groups yet</p>
      ) : (
        groups.map((group) => (
          <Link
            key={group.id}
            to={`/groups/${group.id}`}
            className={currentGroupId === group.id ? 'sidebar-item-active' : 'sidebar-item'}
          >
            <span className="w-6 h-6 rounded-lg bg-gradient-brand flex items-center justify-center
                             text-white text-xs font-bold flex-shrink-0">
              {group.name[0].toUpperCase()}
            </span>
            <span className="truncate">{group.name}</span>
          </Link>
        ))
      )}
    </aside>
  );
}
