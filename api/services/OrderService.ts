import { mockStore } from '../data/store.ts'
import { generateId, generatePickupCode } from '../../shared/utils.ts'
import type { Order, OrderStatus } from '../../shared/types.ts'

export const OrderService = {
  getOrders(userId?: string, groupBuyId?: string, status?: string): Order[] {
    let orders = [...mockStore.orders]
    if (userId) {
      orders = orders.filter(o => o.userId === userId)
    }
    if (groupBuyId) {
      orders = orders.filter(o => o.groupBuyId === groupBuyId)
    }
    if (status) {
      orders = orders.filter(o => o.status === status)
    }
    return orders
  },

  createOrder(data: Omit<Order, 'id' | 'pickupCode' | 'paidAt' | 'createdAt' | 'status'>): Order {
    const order: Order = {
      ...data,
      id: generateId(),
      status: 'paid',
      pickupCode: generatePickupCode(),
      paidAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    }
    mockStore.orders.push(order)

    const groupBuy = mockStore.groupBuys.find(g => g.id === order.groupBuyId)
    if (groupBuy) {
      const commission: {
        id: string
        leaderId: string
        groupBuyId: string
        groupBuyName?: string
        orderId: string
        amount: number
        rate: number
        settled: boolean
        createdAt: string
      } = {
        id: generateId(),
        leaderId: groupBuy.leaderId,
        groupBuyId: groupBuy.id,
        groupBuyName: order.groupBuyName,
        orderId: order.id,
        amount: Math.round(order.totalAmount * groupBuy.commissionRate * 100) / 100,
        rate: groupBuy.commissionRate,
        settled: false,
        createdAt: new Date().toISOString(),
      }
      mockStore.commissions.push(commission as any)
    }

    for (const item of order.items) {
      const product = mockStore.products.find(p => p.id === item.productId)
      if (product) {
        product.purchaseCount += item.quantity
        product.stock = Math.max(0, product.stock - item.quantity)
      }
    }

    return order
  },

  verifyOrder(id: string): Order | undefined {
    const index = mockStore.orders.findIndex(o => o.id === id)
    if (index === -1) return undefined
    if (mockStore.orders[index].status !== 'paid') return undefined
    mockStore.orders[index].status = 'picked' as OrderStatus
    mockStore.orders[index].pickedAt = new Date().toISOString()
    return mockStore.orders[index]
  },

  getOrderByPickupCode(code: string): Order | undefined {
    return mockStore.orders.find(o => o.pickupCode.toUpperCase() === code.toUpperCase())
  },
}
