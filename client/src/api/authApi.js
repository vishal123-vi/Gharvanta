import { axiosClient } from './axiosClient';

export const authApi = {
  register: (payload) => axiosClient.post('/auth/register', payload).then((r) => r.data),

  login: ({ identifier, password, rememberMe }) =>
    axiosClient.post('/auth/login', { identifier, password, rememberMe }).then((r) => r.data),

  getGoogleConfig: () => axiosClient.get('/auth/google/config').then((r) => r.data),

  googleLogin: ({ credential, role }) =>
    axiosClient.post('/auth/google', { credential, role }).then((r) => r.data),

  getMe: () => axiosClient.get('/auth/me').then((r) => r.data),

  forgotPassword: (identifier) =>
    axiosClient.post('/auth/forgot-password', { identifier }).then((r) => r.data),

  // User Settings & Profile Endpoints (/api/user/*)
  updateProfile: (payload) => axiosClient.put('/user/profile', payload).then((r) => r.data),

  uploadAvatar: (avatar) => axiosClient.post('/user/avatar', { avatar }).then((r) => r.data),

  deleteAvatar: () => axiosClient.delete('/user/avatar').then((r) => r.data),

  updateSettings: (payload) => axiosClient.put('/user/settings', payload).then((r) => r.data),

  changePassword: (payload) =>
    axiosClient.put('/user/change-password', payload).then((r) => r.data),

  getSessions: () => axiosClient.get('/user/sessions').then((r) => r.data),

  revokeSession: (sessionId) =>
    axiosClient.delete(`/user/sessions/${sessionId}`).then((r) => r.data),

  exportData: () => axiosClient.get('/user/export').then((r) => r.data),

  deleteAccount: (password) =>
    axiosClient.delete('/user', { data: { password } }).then((r) => r.data),

  // Address CRUD (/api/addresses/*)
  getAddresses: () => axiosClient.get('/addresses').then((r) => r.data),

  addAddress: (payload) => axiosClient.post('/addresses', payload).then((r) => r.data),

  updateAddress: (id, payload) =>
    axiosClient.put(`/addresses/${id}`, payload).then((r) => r.data),

  deleteAddress: (addressId) =>
    axiosClient.delete(`/addresses/${addressId}`).then((r) => r.data),
};
