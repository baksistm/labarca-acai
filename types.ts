
export type ProductType = 'Copo' | 'Barca';

export interface Product {
  id: string;
  name: string;
  type: ProductType;
  price: number;
  available: boolean;
}

export interface Complement {
  id: string;
  name: string;
  price: number;
  available: boolean;
}

export type PaymentMethod = 'Pix' | 'Retirada' | 'Dinheiro';

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  baseProduct: Product;
  complements: Complement[];
  totalValue: number;
  paymentMethod: PaymentMethod;
  status: 'Pendente' | 'Concluído' | 'Cancelado';
  createdAt: string;
}

export interface AdminStats {
  totalOrders: number;
  completedOrders: number;
  totalRevenue: number;
}

export interface CompanySettings {
  name: string;
  logoUrl: string;
  whatsapp: string;
  address: string;
  adminPassword: string;
}
