import { axiosClient } from './axiosClient';

export const supportApi = {
  getTickets: () => axiosClient.get('/support/tickets').then((r) => r.data),
  createTicket: (payload) => axiosClient.post('/support/ticket', payload).then((r) => r.data),
};
