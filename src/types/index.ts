export interface Product {
  id: string;
  name: string;
  description: string;
  sku: string;
  category: string;
  quantity: number;
  minStock: number;
  maxStock: number;
  price: number;
  location: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryTransaction {
  id: string;
  productId: string;
  type: 'entrada' | 'salida';
  quantity: number;
  operator: string;
  notes: string;
  timestamp: Date;
}

export interface QRLabel {
  id: string;
  productId: string;
  qrCode: string;
  generatedAt: Date;
}

export type MovementType = 'entrada' | 'salida';

export interface DashboardStats {
  totalProducts: number;
  totalValue: number;
  lowStock: number;
  recentTransactions: number;
}
