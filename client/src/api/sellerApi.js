import { axiosClient } from './axiosClient';

export const sellerApi = {
  getDashboard: () => axiosClient.get('/seller/dashboard').then((r) => r.data),
  getProducts: () => axiosClient.get('/seller/products').then((r) => r.data),
  createProduct: (payload) => axiosClient.post('/seller/products', payload).then((r) => r.data),
  updateProduct: (id, payload) =>
    axiosClient.put(`/seller/products/${id}`, payload).then((r) => r.data),
  getOrders: () => axiosClient.get('/seller/orders').then((r) => r.data),
  updateOrderStatus: (id, payload) =>
    axiosClient.patch(`/seller/orders/${id}/status`, payload).then((r) => r.data),
};
