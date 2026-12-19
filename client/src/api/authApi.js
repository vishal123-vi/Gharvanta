import { axiosClient } from './axiosClient';

export const authApi = {
  register: ({ name, email, phone, password, confirmPassword, acceptedTerms, role }) =>
    axiosClient
      .post('/auth/register', {
        name,
        email,
        phone,
        password,
        confirmPassword,
        acceptedTerms,
        role,
      })
      .then((r) => r.data),

  login: ({ identifier, password, rememberMe }) =>
    axiosClient.post('/auth/login', { identifier, password, rememberMe }).then((r) => r.data),

  getGoogleConfig: () => axiosClient.get('/auth/google/config').then((r) => r.data),

  googleLogin: ({ credential, role }) =>
    axiosClient.post('/auth/google', { credential, role }).then((r) => r.data),

  getMe: () => axiosClient.get('/auth/me').then((r) => r.data),

  forgotPassword: (identifier) =>
    axiosClient.post('/auth/forgot-password', { identifier }).then((r) => r.data),
};
