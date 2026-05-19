import axiosInstance from './axiosInstance';

export const getPersonalNotes = () =>
  axiosInstance.get('/api/notes').then((r) => r.data.data);

export const getNoteById = (id) =>
  axiosInstance.get(`/api/notes/${id}`).then((r) => r.data.data);

export const createNote = (data) =>
  axiosInstance.post('/api/notes', data).then((r) => r.data.data);

export const updateNote = (id, data) =>
  axiosInstance.put(`/api/notes/${id}`, data).then((r) => r.data.data);

export const deleteNote = (id) =>
  axiosInstance.delete(`/api/notes/${id}`).then((r) => r.data);

export const getNoteHistory = (id) =>
  axiosInstance.get(`/api/notes/${id}/history`).then((r) => r.data.data);

export const restoreNoteVersion = (noteId, versionId) =>
  axiosInstance.post(`/api/notes/${noteId}/restore/${versionId}`).then((r) => r.data.data);

export const getUserTags = () =>
  axiosInstance.get('/api/tags').then((r) => r.data.data);

export const createTag = (data) =>
  axiosInstance.post('/api/tags', data).then((r) => r.data.data);

export const addTagToNote = (noteId, tagId) =>
  axiosInstance.post(`/api/notes/${noteId}/tags/${tagId}`).then((r) => r.data);

export const removeTagFromNote = (noteId, tagId) =>
  axiosInstance.delete(`/api/notes/${noteId}/tags/${tagId}`).then((r) => r.data);
