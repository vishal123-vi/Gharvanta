import { axiosClient } from './axiosClient';

export const orderApi = {
  createOrder: (payload) => axiosClient.post('/orders', payload).then((r) => r.data),
  getMyOrders: (params = {}) => axiosClient.get('/orders', { params }).then((r) => r.data),
  getOrderById: (id) => axiosClient.get(`/orders/${id}`).then((r) => r.data),
  trackOrder: (orderNumber, phone) =>
    axiosClient
      .get(`/orders/track/${encodeURIComponent(orderNumber)}`, {
        params: phone ? { phone } : {},
      })
      .then((r) => r.data),
  cancelOrder: (orderId, reason) =>
    axiosClient.put(`/orders/${orderId}/cancel`, { reason }).then((r) => r.data),
  requestReturn: (orderId, reason) =>
    axiosClient.post(`/orders/${orderId}/return`, { reason }).then((r) => r.data),
  reviewOrder: (orderId, payload) =>
    axiosClient.post(`/orders/${orderId}/review`, payload).then((r) => r.data),
};
