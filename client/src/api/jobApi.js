import axios from 'axios';

export const JOB_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Offered',
  'Rejected',
];

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Extract a readable error message from an Axios error.
export const getApiErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check that the server is running.';
  }
  if (!error.response) {
    return 'Unable to reach the backend server. Make sure the server is running on port 5000.';
  }
  return 'Something went wrong. Please try again.';
};

export const fetchJobs = async ({ search = '', status = 'All' } = {}, signal) => {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (status && status !== 'All') params.status = status;

  const response = await api.get('/jobs', { params, signal });
  return response.data;
};

export const createJob = async (jobData) => {
  const response = await api.post('/jobs', jobData);
  return response.data;
};

export const updateJob = async (id, jobData) => {
  const response = await api.put(`/jobs/${id}`, jobData);
  return response.data;
};

export const deleteJob = async (id) => {
  const response = await api.delete(`/jobs/${id}`);
  return response.data;
};

export default api;
