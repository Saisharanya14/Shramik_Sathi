import api from './api';

export const applyForJob = async (jobId, note = '') => {
  const { data } = await api.post(`/applications/${jobId}`, note ? { note } : {});
  return data;
};

export const fetchMyApplications = async (params = {}) => {
  const { data } = await api.get('/applications/my-applications', { params });
  return data;
};

export const fetchReceivedApplications = async (params = {}) => {
  const { data } = await api.get('/applications/received', { params });
  return data;
};

export const updateApplicationStatus = async (applicationId, applicationStatus) => {
  const { data } = await api.put(`/applications/${applicationId}/status`, {
    applicationStatus,
  });
  return data;
};
