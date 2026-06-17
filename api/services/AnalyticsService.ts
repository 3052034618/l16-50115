import { mockStore } from '../data/store.ts'
import type {
  Analytics,
  CategoryStat,
  TopProduct,
  SalesTrendPoint,
  ProductCategory,
} from '../../shared/types.ts'

const categories: ProductCategory[] = ['生鲜水果', '蔬菜蛋品', '肉禽水产', '粮油调味', '日用百货', '零食饮料']

export const AnalyticsService = {
  getAnalytics(): Analytics {
    const paidOrders = mockStore.orders.filter(o => o.status === 'paid' || o.status === 'picked' || o.status === 'refunded')
    const totalSales = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0)
    const totalOrders = paidOrders.length
    const totalGroupBuys = mockStore.groupBuys.length

    const categorySalesMap = new Map<ProductCategory, { sales: number; orders: number }>()
    for (const cat of categories) {
      categorySalesMap.set(cat, { sales: 0, orders: 0 })
    }

    const productStatsMap = new Map<string, {
      name: string
      image: string
      category: ProductCategory
      sales: number
      orderCount: number
      userSet: Set<string>
    }>()

    for (const order of paidOrders) {
      for (const item of order.items) {
        const product = mockStore.products.find(p => p.id === item.productId)
        if (product) {
          const catStat = categorySalesMap.get(product.category)!
          catStat.sales += item.subtotal
          catStat.orders += 1

          let prodStat = productStatsMap.get(product.id)
          if (!prodStat) {
            prodStat = {
              name: product.name,
              image: product.image,
              category: product.category,
              sales: 0,
              orderCount: 0,
              userSet: new Set(),
            }
            productStatsMap.set(product.id, prodStat)
          }
          prodStat.sales += item.subtotal
          prodStat.orderCount += 1
          prodStat.userSet.add(order.userId)
        }
      }
    }

    const categoryStats: CategoryStat[] = categories.map(cat => ({
      category: cat,
      ...categorySalesMap.get(cat)!,
    }))

    const userOrderMap = new Map<string, Set<string>>()
    for (const order of paidOrders) {
      for (const item of order.items) {
        if (!userOrderMap.has(order.userId)) {
          userOrderMap.set(order.userId, new Set())
        }
        userOrderMap.get(order.userId)!.add(item.productId)
      }
    }

    const topProducts: TopProduct[] = Array.from(productStatsMap.entries())
      .map(([productId, stat]) => {
        let repurchaseUsers = 0
        let totalUsers = 0
        for (const [userId, productSet] of userOrderMap) {
          if (productSet.has(productId)) {
            totalUsers++
            const userOrdersForProduct = paidOrders.filter(o =>
              o.userId === userId && o.items.some(i => i.productId === productId)
            )
            if (userOrdersForProduct.length > 1) repurchaseUsers++
          }
        }
        const repurchaseRate = totalUsers > 0 ? Math.round((repurchaseUsers / totalUsers) * 100) / 100 : 0
        return {
          productId,
          name: stat.name,
          image: stat.image,
          category: stat.category,
          sales: stat.sales,
          orderCount: stat.orderCount,
          repurchaseRate,
        }
      })
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5)

    const salesTrend: SalesTrendPoint[] = []
    const today = new Date()
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const dayOrders = paidOrders.filter(o => o.createdAt.split('T')[0] === dateStr)
      salesTrend.push({
        date: dateStr.slice(5),
        amount: dayOrders.reduce((sum, o) => sum + o.totalAmount, 0) || Math.random() * 500 + 100,
        orders: dayOrders.length || Math.floor(Math.random() * 10) + 1,
      })
    }

    const recommendedProducts: TopProduct[] = Array.from(productStatsMap.entries())
      .map(([productId, stat]) => {
        let repurchaseUsers = 0
        let totalUsers = 0
        for (const [userId, productSet] of userOrderMap) {
          if (productSet.has(productId)) {
            totalUsers++
            const userOrdersForProduct = paidOrders.filter(o =>
              o.userId === userId && o.items.some(i => i.productId === productId)
            )
            if (userOrdersForProduct.length > 1) repurchaseUsers++
          }
        }
        const repurchaseRate = totalUsers > 0 ? Math.round((repurchaseUsers / totalUsers) * 100) / 100 : 0
        return {
          productId,
          name: stat.name,
          image: stat.image,
          category: stat.category,
          sales: stat.sales,
          orderCount: stat.orderCount,
          repurchaseRate,
        }
      })
      .sort((a, b) => b.repurchaseRate - a.repurchaseRate)
      .slice(0, 5)

    return {
      totalSales: Math.round(totalSales * 100) / 100,
      totalOrders,
      totalGroupBuys,
      categoryStats,
      topProducts,
      salesTrend,
      recommendedProducts,
    }
  },
}
