
import { Order, Product, Complement, CompanySettings } from '../types';
import { INITIAL_PRODUCTS, INITIAL_COMPLEMENTS, DEFAULT_SETTINGS } from '../constants';

const STORAGE_KEYS = {
  ORDERS: 'labarca_orders',
  PRODUCTS: 'labarca_products',
  COMPLEMENTS: 'labarca_complements',
  SETTINGS: 'labarca_settings',
};

export const storageService = {
  getOrders: (): Order[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return data ? JSON.parse(data) : [];
  },
  saveOrder: (order: Order) => {
    const orders = storageService.getOrders();
    orders.push(order);
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  },
  updateOrderStatus: (orderId: string, status: Order['status']) => {
    const orders = storageService.getOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index !== -1) {
      orders[index].status = status;
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    }
  },
  getProducts: (): Product[] => {
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return data ? JSON.parse(data) : INITIAL_PRODUCTS;
  },
  saveProducts: (products: Product[]) => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  },
  getComplements: (): Complement[] => {
    const data = localStorage.getItem(STORAGE_KEYS.COMPLEMENTS);
    return data ? JSON.parse(data) : INITIAL_COMPLEMENTS;
  },
  saveComplements: (complements: Complement[]) => {
    localStorage.setItem(STORAGE_KEYS.COMPLEMENTS, JSON.stringify(complements));
  },
  getSettings: (): CompanySettings => {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : DEFAULT_SETTINGS;
  },
  saveSettings: (settings: CompanySettings) => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }
};
