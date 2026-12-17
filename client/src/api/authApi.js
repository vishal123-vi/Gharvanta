import { axiosClient } from './axiosClient';

export const authApi = {
  register: (payload) => axiosClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => axiosClient.post('/auth/login', payload).then((r) => r.data),
  getMe: () => axiosClient.get('/auth/me').then((r) => r.data),
  addAddress: (payload) => axiosClient.post('/auth/me/addresses', payload).then((r) => r.data),
  deleteAddress: (addressId) =>
    axiosClient.delete(`/auth/me/addresses/${addressId}`).then((r) => r.data),
};
