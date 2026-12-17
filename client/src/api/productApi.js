import { axiosClient } from './axiosClient';

export const productApi = {
  getCategories: () => axiosClient.get('/categories').then((r) => r.data),
  getProducts: (params = {}) => axiosClient.get('/products', { params }).then((r) => r.data),
  getProductBySlug: (slug) => axiosClient.get(`/products/${slug}`).then((r) => r.data),
  getCart: () => axiosClient.get('/cart').then((r) => r.data),
  upsertCartItem: (payload) => axiosClient.post('/cart/items', payload).then((r) => r.data),
  removeCartItem: (itemId) => axiosClient.delete(`/cart/items/${itemId}`).then((r) => r.data),
  mergeCart: (items) => axiosClient.post('/cart/merge', { items }).then((r) => r.data),
};
