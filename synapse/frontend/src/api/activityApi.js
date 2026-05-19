import axiosInstance from './axiosInstance';

export const getGroupActivity = (groupId, page = 0, size = 20) =>
  axiosInstance.get(`/api/groups/${groupId}/activity`, { params: { page, size } })
    .then((r) => r.data.data);
