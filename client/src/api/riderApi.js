import { axiosClient } from './axiosClient';

export const riderApi = {
  getDashboard: () => axiosClient.get('/rider/dashboard').then((r) => r.data),
  getAvailablePickups: () => axiosClient.get('/rider/available').then((r) => r.data),
  getMyDeliveries: () => axiosClient.get('/rider/deliveries').then((r) => r.data),
  acceptOrder: (id) => axiosClient.post(`/rider/orders/${id}/accept`).then((r) => r.data),
  updateDeliveryStatus: (id, payload) =>
    axiosClient.patch(`/rider/orders/${id}/status`, payload).then((r) => r.data),
};
