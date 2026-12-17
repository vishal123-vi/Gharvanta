import { axiosClient } from './axiosClient';

export const adminApi = {
  getDashboard: () => axiosClient.get('/admin/dashboard').then((r) => r.data),
  getOrders: (params = {}) => axiosClient.get('/admin/orders', { params }).then((r) => r.data),
  updateOrderStatus: (orderId, payload) =>
    axiosClient.patch(`/admin/orders/${orderId}/status`, payload).then((r) => r.data),
  createProduct: (payload) => axiosClient.post('/products', payload).then((r) => r.data),
  updateProduct: (productId, payload) =>
    axiosClient.put(`/products/${productId}`, payload).then((r) => r.data),
  deleteProduct: (productId) => axiosClient.delete(`/products/${productId}`).then((r) => r.data),
};
