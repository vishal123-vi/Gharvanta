import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const axiosClient = axios.create({
  baseURL,
  timeout: 15000,
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('gharvanta_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Network problem aa rahi hai, kripya dobara koshish karein';
    return Promise.reject(new Error(message));
  }
);
