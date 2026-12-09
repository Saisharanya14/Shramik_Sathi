import api from './api';

export const fetchOpenJobs = async (params = {}) => {
  const { data } = await api.get('/jobs', { params });
  return data;
};

export const fetchJobById = async (jobId) => {
  const { data } = await api.get(`/jobs/${jobId}`);
  return data;
};

export const fetchMyJobs = async (params = {}) => {
  const { data } = await api.get('/jobs/my-jobs', { params });
  return data;
};

export const createJob = async (payload) => {
  const { data } = await api.post('/jobs', payload);
  return data;
};

export const updateJob = async (jobId, payload) => {
  const { data } = await api.put(`/jobs/${jobId}`, payload);
  return data;
};

export const deleteJob = async (jobId) => {
  const { data } = await api.delete(`/jobs/${jobId}`);
  return data;
};
