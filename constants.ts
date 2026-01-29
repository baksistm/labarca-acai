
import { Product, Complement, CompanySettings } from './types';

export const DEFAULT_SETTINGS: CompanySettings = {
  name: 'Açaí La Barca',
  logoUrl: '',
  whatsapp: '5547991981136',
  address: 'Rua Principal, 123 - Centro, Navegantes - SC',
  adminPassword: 'labarca'
};

export const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Copo 300ml', type: 'Copo', price: 15.00, available: true },
  { id: '2', name: 'Copo 500ml', type: 'Copo', price: 22.00, available: true },
  { id: '3', name: 'Copo 700ml', type: 'Copo', price: 28.00, available: true },
  { id: '4', name: 'Barca Pequena', type: 'Barca', price: 35.00, available: true },
  { id: '5', name: 'Barca Média', type: 'Barca', price: 50.00, available: true },
  { id: '6', name: 'Barca Gigante', type: 'Barca', price: 75.00, available: true },
];

export const INITIAL_COMPLEMENTS: Complement[] = [
  { id: 'c1', name: 'Leite Condensado', price: 2.00, available: true },
  { id: 'c2', name: 'Leite em Pó', price: 2.50, available: true },
  { id: 'c3', name: 'Granola', price: 1.50, available: true },
  { id: 'c4', name: 'Morango', price: 4.00, available: true },
  { id: 'c5', name: 'Banana', price: 2.00, available: true },
  { id: 'c6', name: 'Nutella', price: 6.00, available: true },
  { id: 'c7', name: 'Paçoca', price: 1.50, available: true },
  { id: 'c8', name: 'Ovomaltine', price: 3.00, available: true },
];
