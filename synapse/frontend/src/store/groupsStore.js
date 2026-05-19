import { create } from 'zustand';
import {
  getGroups,
  createGroup as createGroupApi,
  getGroupDetail as getGroupDetailApi,
  inviteMember as inviteMemberApi,
  removeMember as removeMemberApi,
  deleteGroup as deleteGroupApi,
} from '../api/groupsApi';
import { getGroupActivity } from '../api/activityApi';

const useGroupsStore = create((set, get) => ({
  groups: [],
  currentGroup: null,
  members: [],
  activityFeed: [],
  isLoading: false,
  error: null,

  fetchGroups: async () => {
    set({ isLoading: true, error: null });
    try {
      const groups = await getGroups();
      set({ groups, isLoading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to load groups', isLoading: false });
    }
  },

  createGroup: async (data) => {
    const group = await createGroupApi(data);
    set((state) => ({ groups: [...state.groups, group] }));
    return group;
  },

  loadGroupDetail: async (groupId) => {
    set({ isLoading: true });
    try {
      const detail = await getGroupDetailApi(groupId);
      set({ currentGroup: detail.group, members: detail.members, isLoading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to load group', isLoading: false });
    }
  },

  deleteGroup: async (groupId) => {
    await deleteGroupApi(groupId);
    set((state) => ({
      groups: state.groups.filter((g) => g.id !== groupId),
      currentGroup: state.currentGroup?.id === groupId ? null : state.currentGroup,
    }));
  },

  inviteMember: async (groupId, data) => {
    const member = await inviteMemberApi(groupId, data);
    set((state) => ({ members: [...state.members, member] }));
    return member;
  },

  removeMember: async (groupId, userId) => {
    await removeMemberApi(groupId, userId);
    set((state) => ({ members: state.members.filter((m) => m.userId !== userId) }));
  },

  fetchActivityFeed: async (groupId) => {
    try {
      const feed = await getGroupActivity(groupId);
      set({ activityFeed: feed.content || [] });
    } catch (err) {
      // Silently fail — feed is supplementary
    }
  },

  prependActivity: (entry) => {
    set((state) => ({ activityFeed: [entry, ...state.activityFeed].slice(0, 50) }));
  },

  clearError: () => set({ error: null }),
}));

export default useGroupsStore;
