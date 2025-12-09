import { create } from 'zustand';
import type { Product, InventoryTransaction, QRLabel } from '@/types';

interface InventoryStore {
  products: Product[];
  transactions: InventoryTransaction[];
  labels: QRLabel[];

  // Acciones para productos
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  getProduct: (id: string) => Product | undefined;

  // Acciones para transacciones
  addTransaction: (transaction: Omit<InventoryTransaction, 'id' | 'timestamp'>) => void;
  getProductTransactions: (productId: string) => InventoryTransaction[];

  // Acciones para etiquetas QR
  generateLabel: (productId: string, qrCode: string) => void;
  getProductLabel: (productId: string) => QRLabel | undefined;

  // Estadísticas
  getLowStockProducts: () => Product[];
  getTotalValue: () => number;
}

export const useInventoryStore = create<InventoryStore>((set, get) => ({
  products: [],
  transactions: [],
  labels: [],

  addProduct: (productData) => {
    const newProduct: Product = {
      ...productData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({ products: [...state.products, newProduct] }));
  },

  updateProduct: (id, productData) => {
    set((state) => ({
      products: state.products.map((p) =>
        p.id === id ? { ...p, ...productData, updatedAt: new Date() } : p
      ),
    }));
  },

  deleteProduct: (id) => {
    set((state) => ({
      products: state.products.filter((p) => p.id !== id),
    }));
  },

  getProduct: (id) => {
    return get().products.find((p) => p.id === id);
  },

  addTransaction: (transactionData) => {
    const newTransaction: InventoryTransaction = {
      ...transactionData,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };

    set((state) => ({
      transactions: [...state.transactions, newTransaction],
    }));

    // Actualizar la cantidad del producto
    const product = get().getProduct(transactionData.productId);
    if (product) {
      const quantityChange = transactionData.type === 'entrada'
        ? transactionData.quantity
        : -transactionData.quantity;

      get().updateProduct(transactionData.productId, {
        quantity: product.quantity + quantityChange,
      });
    }
  },

  getProductTransactions: (productId) => {
    return get().transactions.filter((t) => t.productId === productId);
  },

  generateLabel: (productId, qrCode) => {
    const newLabel: QRLabel = {
      id: crypto.randomUUID(),
      productId,
      qrCode,
      generatedAt: new Date(),
    };
    set((state) => ({ labels: [...state.labels, newLabel] }));
  },

  getProductLabel: (productId) => {
    return get().labels.find((l) => l.productId === productId);
  },

  getLowStockProducts: () => {
    return get().products.filter((p) => p.quantity <= p.minStock);
  },

  getTotalValue: () => {
    return get().products.reduce((total, p) => total + (p.price * p.quantity), 0);
  },
}));
