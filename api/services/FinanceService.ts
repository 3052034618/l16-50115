import { mockStore } from '../data/store.ts'
import type { FinanceOverview } from '../../shared/types.ts'

export const FinanceService = {
  getLeaderFinance(leaderId: string): FinanceOverview {
    const leaderCommissions = mockStore.commissions.filter(c => c.leaderId === leaderId)

    const totalCommission = leaderCommissions.reduce((sum, c) => sum + c.amount, 0)
    const settledCommission = leaderCommissions
      .filter(c => c.settled)
      .reduce((sum, c) => sum + c.amount, 0)
    const pendingCommission = leaderCommissions
      .filter(c => !c.settled)
      .reduce((sum, c) => sum + c.amount, 0)

    const monthlyMap = new Map<string, number>()
    for (const c of leaderCommissions) {
      const month = c.createdAt.slice(0, 7)
      monthlyMap.set(month, (monthlyMap.get(month) || 0) + c.amount)
    }

    const monthlyCommission = Array.from(monthlyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({ month, amount: Math.round(amount * 100) / 100 }))

    while (monthlyCommission.length < 6) {
      const oldest = monthlyCommission[0]?.month || new Date().toISOString().slice(0, 7)
      const [y, m] = oldest.split('-').map(Number)
      const prevDate = new Date(y, m - 2, 1)
      const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`
      monthlyCommission.unshift({ month: prevMonth, amount: 0 })
    }

    return {
      totalCommission: Math.round(totalCommission * 100) / 100,
      settledCommission: Math.round(settledCommission * 100) / 100,
      pendingCommission: Math.round(pendingCommission * 100) / 100,
      monthlyCommission,
      commissions: leaderCommissions,
    }
  },
}
