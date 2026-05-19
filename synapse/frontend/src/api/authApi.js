import axiosInstance from './axiosInstance';

export const register = (data) =>
  axiosInstance.post('/api/auth/register', data).then((r) => r.data.data);

export const login = (data) =>
  axiosInstance.post('/api/auth/login', data).then((r) => r.data.data);

export const logout = () =>
  axiosInstance.post('/api/auth/logout');

export const refreshToken = () =>
  axiosInstance.post('/api/auth/refresh', {});
