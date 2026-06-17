import { mockStore } from '../data/store.ts'
import { generateId } from '../../shared/utils.ts'
import type { GroupBuy, Order, GroupBuySummary, GroupBuyStatus } from '../../shared/types.ts'

export const GroupBuyService = {
  getGroupBuys(leaderId?: string, status?: string): GroupBuy[] {
    let groupBuys = [...mockStore.groupBuys]
    if (leaderId) {
      groupBuys = groupBuys.filter(g => g.leaderId === leaderId)
    }
    if (status) {
      groupBuys = groupBuys.filter(g => g.status === status)
    }
    return groupBuys
  },

  getGroupBuy(id: string): GroupBuy | undefined {
    return mockStore.groupBuys.find(g => g.id === id)
  },

  createGroupBuy(data: Omit<GroupBuy, 'id' | 'createdAt' | 'shareCode'>): GroupBuy {
    const leader = mockStore.users.find(u => u.id === data.leaderId)
    const shareCode = Math.random().toString(36).slice(2, 8).toUpperCase() + Date.now().toString(36).slice(-4)
    const groupBuy: GroupBuy = {
      ...data,
      id: generateId(),
      leaderName: leader?.name,
      createdAt: new Date().toISOString(),
      shareCode,
    }
    mockStore.groupBuys.push(groupBuy)
    return groupBuy
  },

  getGroupBuyOrders(id: string): Order[] {
    return mockStore.orders.filter(o => o.groupBuyId === id && (o.status === 'paid' || o.status === 'picked'))
  },

  getGroupBuySummary(id: string): GroupBuySummary | undefined {
    const groupBuy = mockStore.groupBuys.find(g => g.id === id)
    if (!groupBuy) return undefined

    const orders = mockStore.orders.filter(o => o.groupBuyId === id && (o.status === 'paid' || o.status === 'picked'))
    const itemMap = new Map<string, {
      productId: string
      productName: string
      productImage: string
      totalQuantity: number
      unit: string
      totalAmount: number
    }>()

    let totalAmount = 0

    for (const order of orders) {
      totalAmount += order.totalAmount
      for (const item of order.items) {
        const existing = itemMap.get(item.productId)
        if (existing) {
          existing.totalQuantity += item.quantity
          existing.totalAmount += item.subtotal
        } else {
          itemMap.set(item.productId, {
            productId: item.productId,
            productName: item.productName,
            productImage: item.productImage,
            totalQuantity: item.quantity,
            unit: item.unit,
            totalAmount: item.subtotal,
          })
        }
      }
    }

    return {
      groupBuyId: groupBuy.id,
      groupBuyName: `${groupBuy.community}团购活动`,
      community: groupBuy.community,
      items: Array.from(itemMap.values()),
      orderCount: orders.length,
      totalAmount,
    }
  },

  updateGroupBuyStatus(id: string, status: GroupBuyStatus): GroupBuy | undefined {
    const index = mockStore.groupBuys.findIndex(g => g.id === id)
    if (index === -1) return undefined
    mockStore.groupBuys[index].status = status
    return mockStore.groupBuys[index]
  },

  notifyPickup(id: string): { success: boolean; notifiedCount: number } {
    const orders = mockStore.orders.filter(o => o.groupBuyId === id && o.status === 'paid')
    let count = 0
    for (const order of orders) {
      order.reminderSent = true
      count++
    }
    return { success: true, notifiedCount: count }
  },
}
