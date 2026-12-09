import api from './api';

export const getMyProfile = async () => {
  const { data } = await api.get('/users/profile');
  return data;
};

export const updateMyProfile = async (payload) => {
  const { data } = await api.put('/users/profile', payload);
  return data;
};

export const deleteMyProfile = async () => {
  const { data } = await api.delete('/users/profile');
  return data;
};

export const getPublicProfile = async (userId) => {
  const { data } = await api.get(`/users/${userId}`);
  return data;
};
