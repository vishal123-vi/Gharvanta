import { apiClient } from './apiClient';

export const authApi = {
  login: ({ identifier, password, rememberMe }) =>
    apiClient.post('/auth/login', { identifier, password, rememberMe }).then((r) => r.data),

  register: ({ name, email, phone, password, confirmPassword, acceptedTerms }) =>
    apiClient
      .post('/auth/register', {
        name,
        email,
        phone,
        password,
        confirmPassword,
        acceptedTerms,
      })
      .then((r) => r.data),

  getMe: () => apiClient.get('/auth/me').then((r) => r.data),

  forgotPassword: (identifier) =>
    apiClient.post('/auth/forgot-password', { identifier }).then((r) => r.data),
};
