import { mockStore } from '../data/store.ts'
import { generateId } from '../../shared/utils.ts'
import type { Product } from '../../shared/types.ts'

export const ProductService = {
  getProducts(supplierId?: string, category?: string): Product[] {
    let products = [...mockStore.products]
    if (supplierId) {
      products = products.filter(p => p.supplierId === supplierId)
    }
    if (category) {
      products = products.filter(p => p.category === category)
    }
    return products
  },

  getProduct(id: string): Product | undefined {
    return mockStore.products.find(p => p.id === id)
  },

  createProduct(data: Omit<Product, 'id' | 'createdAt' | 'purchaseCount'>): Product {
    const supplier = mockStore.users.find(u => u.id === data.supplierId)
    const product: Product = {
      ...data,
      id: generateId(),
      supplierName: supplier?.name,
      createdAt: new Date().toISOString(),
      purchaseCount: 0,
    }
    mockStore.products.push(product)
    return product
  },

  updateProduct(id: string, data: Partial<Omit<Product, 'id' | 'createdAt'>>): Product | undefined {
    const index = mockStore.products.findIndex(p => p.id === id)
    if (index === -1) return undefined
    mockStore.products[index] = { ...mockStore.products[index], ...data }
    return mockStore.products[index]
  },

  deleteProduct(id: string): boolean {
    const index = mockStore.products.findIndex(p => p.id === id)
    if (index === -1) return false
    mockStore.products.splice(index, 1)
    return true
  },
}
