import { axiosClient } from './axiosClient';

export const authApi = {
  register: ({
    name,
    email,
    phone,
    password,
    confirmPassword,
    acceptedTerms,
    role,
    shopName,
    vehicleType,
  }) =>
    axiosClient
      .post('/auth/register', {
        name,
        email,
        phone,
        password,
        confirmPassword,
        acceptedTerms,
        role,
        shopName,
        vehicleType,
      })
      .then((r) => r.data),

  updateProfile: (payload) => axiosClient.put('/auth/me', payload).then((r) => r.data),

  changePassword: (payload) =>
    axiosClient.put('/auth/change-password', payload).then((r) => r.data),

  addAddress: (payload) => axiosClient.post('/auth/me/addresses', payload).then((r) => r.data),

  deleteAddress: (addressId) =>
    axiosClient.delete(`/auth/me/addresses/${addressId}`).then((r) => r.data),

  login: ({ identifier, password, rememberMe }) =>
    axiosClient.post('/auth/login', { identifier, password, rememberMe }).then((r) => r.data),

  getGoogleConfig: () => axiosClient.get('/auth/google/config').then((r) => r.data),

  googleLogin: ({ credential, role }) =>
    axiosClient.post('/auth/google', { credential, role }).then((r) => r.data),

  getMe: () => axiosClient.get('/auth/me').then((r) => r.data),

  forgotPassword: (identifier) =>
    axiosClient.post('/auth/forgot-password', { identifier }).then((r) => r.data),
};
