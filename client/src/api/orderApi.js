import { axiosClient } from './axiosClient';

export const orderApi = {
  createOrder: (payload) => axiosClient.post('/orders', payload).then((r) => r.data),
  getMyOrders: () => axiosClient.get('/orders/my').then((r) => r.data),
  trackOrder: (orderNumber, phone) =>
    axiosClient
      .get(`/orders/track/${encodeURIComponent(orderNumber)}`, {
        params: phone ? { phone } : {},
      })
      .then((r) => r.data),
  cancelOrder: (orderId, reason) =>
    axiosClient.patch(`/orders/${orderId}/cancel`, { reason }).then((r) => r.data),
};
