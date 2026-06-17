import { mockStore } from '../data/store.ts'
import { generateId } from '../../shared/utils.ts'
import type { RefundRequest, RefundStatus } from '../../shared/types.ts'

export const RefundService = {
  getRefunds(role?: string, status?: string): RefundRequest[] {
    let refunds = [...mockStore.refunds]
    if (status) {
      refunds = refunds.filter(r => r.status === status)
    }
    if (role === 'leader') {
      refunds = refunds.filter(r => r.status === 'pending_leader' || r.status === 'approved' || r.status === 'rejected')
    } else if (role === 'supplier') {
      refunds = refunds.filter(r => r.status === 'pending_supplier' || r.status === 'approved' || r.status === 'rejected')
    }
    return refunds
  },

  createRefund(data: Omit<RefundRequest, 'id' | 'status' | 'createdAt'>): RefundRequest {
    const user = mockStore.users.find(u => u.id === data.userId)
    const refund: RefundRequest = {
      ...data,
      id: generateId(),
      userName: user?.name,
      status: 'pending_leader',
      createdAt: new Date().toISOString(),
    }
    mockStore.refunds.push(refund)

    const order = mockStore.orders.find(o => o.id === data.orderId)
    if (order) {
      order.previousStatus = order.status
      order.status = 'refunding'
    }

    return refund
  },

  approveRefund(id: string, note?: string): RefundRequest | undefined {
    const index = mockStore.refunds.findIndex(r => r.id === id)
    if (index === -1) return undefined

    const refund = mockStore.refunds[index]
    if (refund.status === 'pending_leader') {
      refund.status = 'pending_supplier' as RefundStatus
    } else if (refund.status === 'pending_supplier') {
      refund.status = 'approved' as RefundStatus
      refund.processedAt = new Date().toISOString()
      refund.processNote = note

      const order = mockStore.orders.find(o => o.id === refund.orderId)
      if (order) {
        order.status = 'refunded'
      }
    }
    if (note) refund.processNote = note
    return refund
  },

  rejectRefund(id: string, note: string): RefundRequest | undefined {
    const index = mockStore.refunds.findIndex(r => r.id === id)
    if (index === -1) return undefined

    const refund = mockStore.refunds[index]
    refund.status = 'rejected' as RefundStatus
    refund.processedAt = new Date().toISOString()
    refund.processNote = note

    const order = mockStore.orders.find(o => o.id === refund.orderId)
    if (order && order.status === 'refunding') {
      if (order.previousStatus) {
        order.status = order.previousStatus
      } else if (order.pickedAt) {
        order.status = 'picked'
      } else {
        order.status = 'paid'
      }
    }

    return refund
  },
}
