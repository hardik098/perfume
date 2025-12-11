'use client'

import { useQuery } from '@tanstack/react-query'
import React, { useCallback, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { httpRequest } from '@/lib/http-client'
import { queryKeys } from '@/lib/query-keys'
import { cn } from '@/utilities/cn'
import { Activity, AlertCircle, DollarSign, Package, ShoppingCart, TrendingUp, Users } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'

interface AnalyticsData {
  overview: {
    totalOrders: number
    totalCustomers: number
    totalProducts: number
    totalRevenue: number
    avgOrderValue: number
    conversionRate: number
    lowStockProducts: number
  }
  charts: {
    dailySales: Array<{ date: string; sales: number }>
    customerGrowth: Array<{ date: string; customers: number }>
    orderStatus: Array<{ status: string; count: number }>
  }
  topProducts: Array<{ productId: string; title: string; orders: number; revenue: number }>
  recentOrders: Array<{
    id: string
    customer: string
    amount: number
    status: string
    date: string
  }>
  period: string
}

const PERIOD_OPTIONS = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
]

const CHART_COLORS = {
  primary: '#000000',
  secondary: '#525252',
  accent: '#A3A3A3',
  muted: '#E5E5E5',
}

const seedRoutesEnabled =
  process.env.NEXT_PUBLIC_ENABLE_SEED_ROUTES === 'true' || process.env.NODE_ENV !== 'production'

export const AdminAnalyticsDashboard: React.FC = () => {
  const [period, setPeriod] = useState('30d')
  const [seedingPages, setSeedingPages] = useState(false)
  const [seedingData, setSeedingData] = useState(false)

  const handleSeedPages = useCallback(async () => {
    if (!seedRoutesEnabled) {
      toast.info('Seeding endpoints are disabled in this environment.')
      return
    }

    if (seedingPages) {
      toast.info('Seeding pages already in progress.')
      return
    }

    setSeedingPages(true)

    try {
      toast.promise(
        fetch('/next/seed-pages', { method: 'POST', credentials: 'include' }).then((res) => {
          if (!res.ok) {
            throw new Error('Failed to seed pages')
          }
          return res.json()
        }),
        {
          loading: 'Seeding pages and configuration...',
          success: 'Pages and configuration seeded successfully!',
          error: 'Failed to seed pages and configuration.',
        },
      )
    } catch (_err) {
      toast.error('An error occurred while seeding pages.')
    } finally {
      setSeedingPages(false)
    }
  }, [seedingPages])

  const handleSeedData = useCallback(async () => {
    if (!seedRoutesEnabled) {
      toast.info('Seeding endpoints are disabled in this environment.')
      return
    }

    if (seedingData) {
      toast.info('Seeding data already in progress.')
      return
    }

    setSeedingData(true)

    try {
      toast.promise(
        fetch('/next/seed-data', { method: 'POST', credentials: 'include' }).then((res) => {
          if (!res.ok) {
            throw new Error('Failed to seed data')
          }
          return res.json()
        }),
        {
          loading: 'Seeding data (products, customers, orders, etc.)...',
          success: 'Data seeded successfully!',
          error: 'Failed to seed data.',
        },
      )
    } catch (_err) {
      toast.error('An error occurred while seeding data.')
    } finally {
      setSeedingData(false)
    }
  }, [seedingData])

  const { data, isLoading, error } = useQuery<AnalyticsData>({
    queryKey: queryKeys.adminAnalytics.byPeriod(period),
    queryFn: async () => {
      const response = await httpRequest<AnalyticsData>({
        method: 'GET',
        path: `/api/admin/analytics?period=${period}`,
        credentials: 'include',
      })
      return response
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  })

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="border-gray-300 bg-gray-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-gray-900">
              <AlertCircle className="h-5 w-5" />
              <p>Failed to load analytics. Please try again later.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-black text-white'
      case 'processing':
        return 'bg-gray-800 text-white'
      case 'cancelled':
        return 'bg-gray-400 text-white'
      default:
        return 'bg-gray-200 text-gray-800'
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-gray-200 bg-white">
        <div className="container mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-black">Analytics Dashboard</h1>
              <p className="mt-2 text-base text-gray-600">Monitor your store performance and key metrics</p>
            </div>

            {/* Seed Buttons */}
            {seedRoutesEnabled && (
            <div className="flex gap-3">
              <Button
                onClick={handleSeedPages}
                disabled={seedingPages || seedingData}
                variant="outline"
                size="sm"
                className="border-black text-black hover:bg-black hover:text-white disabled:opacity-50"
              >
                {seedingPages ? 'Seeding...' : 'Seed Pages & Config'}
              </Button>
              <Button
                onClick={handleSeedData}
                disabled={seedingPages || seedingData}
                variant="outline"
                size="sm"
                className="border-black text-black hover:bg-black hover:text-white disabled:opacity-50"
              >
                {seedingData ? 'Seeding...' : 'Seed Data'}
              </Button>
            </div>
            )}
          </div>

          {/* Period Selector */}
          <div className="mt-6 flex gap-2">
            {PERIOD_OPTIONS.map((option) => (
              <Button
                key={option.value}
                onClick={() => setPeriod(option.value)}
                variant={period === option.value ? 'default' : 'outline'}
                size="sm"
                className={cn(
                  'font-medium',
                  period === option.value
                    ? 'bg-black text-white border-black'
                    : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                )}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {isLoading ? (
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-36 w-full" />
              ))}
            </div>
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        ) : (
          <>
            {/* Key Metrics */}
            <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Total Revenue</p>
                      <p className="mt-2 text-3xl font-bold text-black">
                        {formatCurrency(data?.overview.totalRevenue || 0)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">Across all orders</p>
                    </div>
                    <div className="rounded-full bg-gray-900 p-3">
                      <DollarSign className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Total Orders</p>
                      <p className="mt-2 text-3xl font-bold text-black">{data?.overview.totalOrders || 0}</p>
                      <p className="mt-1 text-xs text-gray-500">In selected period</p>
                    </div>
                    <div className="rounded-full bg-gray-900 p-3">
                      <ShoppingCart className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Total Customers</p>
                      <p className="mt-2 text-3xl font-bold text-black">{data?.overview.totalCustomers || 0}</p>
                      <p className="mt-1 text-xs text-gray-500">Registered users</p>
                    </div>
                    <div className="rounded-full bg-gray-900 p-3">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Avg Order Value</p>
                      <p className="mt-2 text-3xl font-bold text-black">
                        {formatCurrency(data?.overview.avgOrderValue || 0)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">Per transaction</p>
                    </div>
                    <div className="rounded-full bg-gray-900 p-3">
                      <TrendingUp className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Total Products</p>
                      <p className="mt-2 text-3xl font-bold text-black">{data?.overview.totalProducts || 0}</p>
                      <p className="mt-1 text-xs text-gray-500">In inventory</p>
                    </div>
                    <div className="rounded-full bg-gray-900 p-3">
                      <Package className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Low Stock</p>
                      <p className="mt-2 text-3xl font-bold text-black">
                        {data?.overview.lowStockProducts || 0}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">Need restock</p>
                    </div>
                    <div className="rounded-full bg-gray-500 p-3">
                      <AlertCircle className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Conversion</p>
                      <p className="mt-2 text-3xl font-bold text-black">
                        {data?.overview.conversionRate.toFixed(1) || 0}%
                      </p>
                      <p className="mt-1 text-xs text-gray-500">Rate</p>
                    </div>
                    <div className="rounded-full bg-gray-900 p-3">
                      <Activity className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Growth</p>
                      <p className="mt-2 text-3xl font-bold text-black">+12.5%</p>
                      <p className="mt-1 text-xs text-green-600">vs last period</p>
                    </div>
                    <div className="rounded-full bg-gray-900 p-3">
                      <TrendingUp className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="mb-8 grid gap-6 lg:grid-cols-2">
              {/* Daily Sales Chart */}
              <Card className="border-gray-200 bg-white">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-black">Daily Sales</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={data?.charts.dailySales}>
                      <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.3} />
                          <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.muted} />
                      <XAxis dataKey="date" tickFormatter={formatDate} stroke={CHART_COLORS.secondary} />
                      <YAxis tickFormatter={(value) => `$${value}`} stroke={CHART_COLORS.secondary} />
                      <Tooltip
                        labelFormatter={(label) => formatDate(label)}
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #E5E5E5',
                          borderRadius: '4px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="sales"
                        stroke={CHART_COLORS.primary}
                        fillOpacity={1}
                        fill="url(#colorSales)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Customer Growth Chart */}
              <Card className="border-gray-200 bg-white">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-black">Customer Growth</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={data?.charts.customerGrowth}>
                      <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.muted} />
                      <XAxis dataKey="date" tickFormatter={formatDate} stroke={CHART_COLORS.secondary} />
                      <YAxis stroke={CHART_COLORS.secondary} />
                      <Tooltip
                        labelFormatter={(label) => formatDate(label)}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #E5E5E5',
                          borderRadius: '4px',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="customers"
                        stroke={CHART_COLORS.primary}
                        strokeWidth={2}
                        dot={{ fill: CHART_COLORS.primary }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Order Status Chart */}
              <Card className="border-gray-200 bg-white">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-black">Order Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={data?.charts.orderStatus}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        fill={CHART_COLORS.primary}
                        label
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #E5E5E5',
                          borderRadius: '4px',
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Top Products Chart */}
              <Card className="border-gray-200 bg-white">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-black">Top Products</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data?.topProducts?.slice(0, 10)}>
                      <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.muted} />
                      <XAxis
                        dataKey="title"
                        angle={-45}
                        textAnchor="end"
                        height={120}
                        tick={{ fontSize: 10 }}
                        stroke={CHART_COLORS.secondary}
                      />
                      <YAxis stroke={CHART_COLORS.secondary} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #E5E5E5',
                          borderRadius: '4px',
                        }}
                      />
                      <Bar dataKey="orders" fill={CHART_COLORS.primary} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Recent Orders & Top Products Tables */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Recent Orders */}
              <Card className="border-gray-200 bg-white">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-black">Recent Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data?.recentOrders.map((order) => (
                      <div
                        key={order.id}
                        className="flex items-center justify-between border-b border-gray-200 pb-4 last:border-0"
                      >
                        <div>
                          <p className="font-medium text-black">{order.customer}</p>
                          <p className="text-sm text-gray-600">{formatDate(order.date)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-black">{formatCurrency(order.amount)}</p>
                          <span
                            className={cn(
                              'mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide',
                              getStatusColor(order.status)
                            )}
                          >
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Top Products */}
              <Card className="border-gray-200 bg-white">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-black">Top Selling Products</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data?.topProducts.slice(0, 10).map((product, index) => (
                      <div
                        key={product.productId}
                        className="flex items-center justify-between border-b border-gray-200 pb-4 last:border-0"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-xs font-bold text-white">
                            {index + 1}
                          </span>
                          <div>
                            <p className="font-medium text-black">{product.title}</p>
                            <p className="text-sm text-gray-600">{product.orders} orders</p>
                          </div>
                        </div>
                        <p className="font-bold text-black">{formatCurrency(product.revenue)}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
