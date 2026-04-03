import { api } from './api';

export interface CartApiItem {
  cartItemId: number;
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  subtotal: number;
  imageURL?: string;
}

export interface CartApiResponse {
  cartId: number;
  userId: number;
  total: number;
  itemCount: number;
  items: CartApiItem[];
}

export const cartService = {
  async getCart(): Promise<CartApiResponse | { items: [] }> {
    const res = await api.get<CartApiResponse | { items: [] }>('/Cart/GetCart');
    return res.data;
  },

  async addToCart(productId: number, quantity: number) {
    const res = await api.post('/Cart/AddToCart', {
      productId,
      quantity,
    });
    return res.data;
  },

  async updateCartItem(cartItemId: number, quantity: number) {
    const res = await api.put('/Cart/UpdateCartItem', {
      cartItemId,
      quantity,
    });
    return res.data;
  },

  async removeFromCart(cartItemId: number) {
    await api.delete(`/Cart/RemoveFromCart/${cartItemId}`);
  },

  async clearCart() {
    await api.delete('/Cart/ClearCart');
  },
};
