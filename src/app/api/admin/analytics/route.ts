import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

// Helper function to check if user is admin
async function checkAdmin() {
  const payload = await getPayload({ config: configPromise })
  const headersList = await headers()
  const { user } = await payload.auth({ headers: headersList })
  
  if (user && 'collection' in user && user.collection === 'admins') {
    return true
  }
  
  return false
}

// Helper function to get date range for analytics
function getDateRange(period: string = '30d') {
  const now = new Date()
  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90
  const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
  
  return { startDate, endDate: now }
}

export async function GET(request: Request) {
  try {
    // Check if user is admin
    const isAdmin = await checkAdmin()
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = await getPayload({ config: configPromise })
    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || '30d'
    const { startDate, endDate } = getDateRange(period)

    // Fetch all data in parallel
    const [
      totalOrders,
      totalCustomers,
      totalProducts,
      totalRevenue,
      recentOrders,
      productStats,
      orderStatusStats,
      dailySales,
      topProducts,
      customerGrowth
    ] = await Promise.all([
      // Total orders
      payload.find({
        collection: 'orders',
        where: {
          createdAt: {
            greater_than_equal: startDate.toISOString(),
          },
        },
        limit: 0,
      }),

      // Total customers
      payload.find({
        collection: 'users',
        limit: 0,
      }),

      // Total products
      payload.find({
        collection: 'products',
        limit: 0,
      }),

      // Total revenue from transactions
      payload.find({
        collection: 'transactions',
        where: {
          and: [
            {
              status: {
                equals: 'succeeded',
              },
            },
          {
            createdAt: {
              greater_than_equal: startDate.toISOString(),
            },
          },
          ],
        },
        limit: 0,
      }),

      // Recent orders
      payload.find({
        collection: 'orders',
        where:           {
            createdAt: {
              greater_than_equal: startDate.toISOString(),
            },
          },
        limit: 10,
        sort: '-createdAt',
        depth: 1,
      }),

      // Product stats
      payload.find({
        collection: 'products',
        limit: 1000,
        select: {
          title: true,
          inventory: true,
          priceInUSD: true,
        },
      }),

      // Order status stats
      payload.find({
        collection: 'orders',
        where:           {
            createdAt: {
              greater_than_equal: startDate.toISOString(),
            },
          },
        limit: 0,
      }),

      // Daily sales (last 30 days)
      payload.find({
        collection: 'transactions',
        where: {
          and: [
            {
              status: {
                equals: 'succeeded',
              },
            },
          {
            createdAt: {
              greater_than_equal: startDate.toISOString(),
            },
          },
          ],
        },
        limit: 1000,
      }),

      // Top products by orders
      payload.find({
        collection: 'orders',
        where:           {
            createdAt: {
              greater_than_equal: startDate.toISOString(),
            },
          },
        limit: 1000,
      }),

      // Customer growth
      payload.find({
        collection: 'users',
        where:           {
            createdAt: {
              greater_than_equal: startDate.toISOString(),
            },
          },
        limit: 1000,
      }),
    ])

    // Calculate revenue
    const revenue = totalRevenue.docs.reduce((sum, transaction) => {
      return sum + (transaction.amount || 0)
    }, 0)

    // Calculate order status breakdown
    const statusCounts = orderStatusStats.docs.reduce((acc, order) => {
      const status = order.status || 'unknown'
      acc[status] = (acc[status] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    // Calculate daily sales
    const dailySalesMap: Record<string, number> = {}
    dailySales.docs.forEach((transaction) => {
      const date = new Date(transaction.createdAt).toISOString().split('T')[0]
      dailySalesMap[date] = (dailySalesMap[date] || 0) + (transaction.amount || 0)
    })

    // Generate all dates in range
    const dates: string[] = []
    for (let i = 0; i < parseInt(period.replace('d', '')); i++) {
      const date = new Date(endDate.getTime() - i * 24 * 60 * 60 * 1000)
      dates.push(date.toISOString().split('T')[0])
    }
    dates.reverse()

    // Format daily sales data
    const dailySalesData = dates.map(date => ({
      date,
      sales: dailySalesMap[date] || 0,
    }))

    // Calculate low stock products
    const lowStockProducts = productStats.docs.filter(
      product => (product.inventory || 0) < 10
    ).length

    // Calculate top products
    const productOrderCounts: Record<string, { count: number; revenue: number; title: string }> = {}
    topProducts.docs.forEach((order) => {
      order.items?.forEach((item) => {
        const productId = item.product as string
        if (productId) {
          if (!productOrderCounts[productId]) {
            productOrderCounts[productId] = { count: 0, revenue: 0, title: 'Unknown' }
          }
          productOrderCounts[productId].count += item.quantity
          // Approximate revenue (without actual product price from order)
          productOrderCounts[productId].revenue += item.quantity * 50 // placeholder
        }
      })
    })

    // Get top 10 products
    const topProductsData = Object.entries(productOrderCounts)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 10)
      .map(([productId, data]) => ({
        productId,
        title: data.title,
        orders: data.count,
        revenue: data.revenue,
      }))

    // Calculate customer growth
    const customerGrowthMap: Record<string, number> = {}
    customerGrowth.docs.forEach((customer) => {
      const date = new Date(customer.createdAt).toISOString().split('T')[0]
      customerGrowthMap[date] = (customerGrowthMap[date] || 0) + 1
    })

    const customerGrowthData = dates.map(date => ({
      date,
      customers: customerGrowthMap[date] || 0,
    }))

    // Calculate average order value
    const avgOrderValue = totalOrders.docs.length > 0
      ? revenue / totalOrders.docs.length
      : 0

    // Calculate conversion rate (orders / unique customers)
    const uniqueCustomers = new Set(
      totalOrders.docs
        .map(order => order.customer)
        .filter(Boolean)
    ).size

    const conversionRate = uniqueCustomers > 0
      ? (totalOrders.docs.length / uniqueCustomers) * 100
      : 0

    // Format recent orders
    const recentOrdersData = recentOrders.docs.map(order => ({
      id: order.id,
      customer: order.customerEmail || 'Guest',
      amount: order.amount || 0,
      status: order.status || 'unknown',
      date: new Date(order.createdAt).toISOString(),
    }))

    return NextResponse.json({
      overview: {
        totalOrders: totalOrders.docs.length,
        totalCustomers: totalCustomers.docs.length,
        totalProducts: totalProducts.docs.length,
        totalRevenue: revenue,
        avgOrderValue,
        conversionRate,
        lowStockProducts,
      },
      charts: {
        dailySales: dailySalesData,
        customerGrowth: customerGrowthData,
        orderStatus: Object.entries(statusCounts).map(([status, count]) => ({
          status,
          count,
        })),
      },
      topProducts: topProductsData,
      recentOrders: recentOrdersData,
      period,
    })
  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics data' },
      { status: 500 }
    )
  }
}

