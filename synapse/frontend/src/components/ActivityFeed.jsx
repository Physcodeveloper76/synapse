import React, { useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import useGroupsStore from '../store/groupsStore';
import { format } from 'date-fns';

const supabaseUrl  = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnon = process.env.REACT_APP_SUPABASE_ANON_KEY;
const supabase     = supabaseUrl && supabaseAnon
  ? createClient(supabaseUrl, supabaseAnon)
  : null;

const ACTION_ICONS = {
  note_created:        '📝',
  note_updated:        '✏️',
  reminder_completed:  '✅',
  member_joined:       '👤',
  reminder_created:    '🔔',
};

export default function ActivityFeed({ groupId }) {
  const { activityFeed, fetchActivityFeed, prependActivity } = useGroupsStore();

  useEffect(() => {
    fetchActivityFeed(groupId);
  }, [groupId, fetchActivityFeed]);

  // Supabase Realtime subscription (anon key — safe with RLS)
  useEffect(() => {
    if (!supabase || !groupId) return;

    const channel = supabase
      .channel(`activity_feed:group_id=eq.${groupId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'activity_feed',
          filter: `group_id=eq.${groupId}`,
        },
        (payload) => {
          prependActivity(payload.new);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [groupId, prependActivity]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse-slow" />
        <h3 className="text-sm font-semibold text-white">Live Activity</h3>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {activityFeed.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-6">No activity yet</p>
        ) : (
          activityFeed.map((entry) => (
            <div key={entry.id}
                 className="flex items-start gap-3 animate-slide-up">
              <span className="text-base flex-shrink-0 mt-0.5">
                {ACTION_ICONS[entry.actionType] || '📌'}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-300 leading-snug">
                  <span className="font-medium text-white">{entry.actorDisplayName}</span>{' '}
                  {entry.actionType.replace(/_/g, ' ')}
                </p>
                <p className="text-xs text-gray-600 mt-0.5">
                  {format(new Date(entry.createdAt), 'h:mm a')}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
