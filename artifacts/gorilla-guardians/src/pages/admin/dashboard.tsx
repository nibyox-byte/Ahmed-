import React from 'react';
import { useGetAdminStats } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, ShoppingBag, Calendar, Users, TrendingUp, Package, Star, Truck } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

function StatCard({ title, value, icon: Icon, sub, color = 'text-primary' }: {
  title: string; value: React.ReactNode; icon: React.ElementType; sub?: string; color?: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={`p-2 rounded-lg bg-primary/10 ${color}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
      </CardContent>
    </Card>
  );
}

function SkeletonCard() {
  return (
    <Card>
      <CardHeader className="pb-2"><Skeleton className="h-4 w-32" /></CardHeader>
      <CardContent><Skeleton className="h-8 w-20" /></CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetAdminStats();

  const chartData = [
    { name: 'Products', value: stats?.totalProducts ?? 0, fill: '#2D6A4F' },
    { name: 'Experiences', value: stats?.totalExperiences ?? 0, fill: '#40916C' },
    { name: 'Orders', value: stats?.totalOrders ?? 0, fill: '#B87333' },
    { name: 'Bookings', value: stats?.totalBookings ?? 0, fill: '#D4A853' },
    { name: 'Users', value: stats?.totalUsers ?? 0, fill: '#74C69D' },
  ];

  const quickLinks = [
    { href: '/admin/products', label: 'Manage Products', icon: Package },
    { href: '/admin/experiences', label: 'Manage Experiences', icon: Calendar },
    { href: '/admin/orders', label: 'View Orders', icon: ShoppingBag },
    { href: '/admin/bookings', label: 'View Bookings', icon: Calendar },
    { href: '/admin/artisans', label: 'Manage Artisans', icon: Users },
    { href: '/admin/deliveries', label: 'Track Deliveries', icon: Truck },
    { href: '/admin/reviews', label: 'Moderate Reviews', icon: Star },
    { href: '/admin/events', label: 'Manage Events', icon: TrendingUp },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1">Welcome to the Gorilla Guardians Village admin panel.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          [1,2,3,4].map(i => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              title="Total Revenue"
              value={`$${(stats?.totalRevenue ?? 0).toLocaleString()}`}
              icon={DollarSign}
              sub="From all orders"
            />
            <StatCard
              title="Total Orders"
              value={stats?.totalOrders ?? 0}
              icon={ShoppingBag}
              sub="E-commerce orders"
              color="text-amber-600"
            />
            <StatCard
              title="Total Bookings"
              value={stats?.totalBookings ?? 0}
              icon={Calendar}
              sub="Experience bookings"
              color="text-blue-600"
            />
            <StatCard
              title="Total Users"
              value={stats?.totalUsers ?? 0}
              icon={Users}
              sub="Registered accounts"
              color="text-purple-600"
            />
          </>
        )}
      </div>

      {/* Secondary Stats */}
      {!isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Products"
            value={stats?.totalProducts ?? 0}
            icon={Package}
            sub="Items in marketplace"
            color="text-green-600"
          />
          <StatCard
            title="Experiences"
            value={stats?.totalExperiences ?? 0}
            icon={TrendingUp}
            sub="Active experiences"
            color="text-orange-600"
          />
          <StatCard
            title="Pending Orders"
            value={stats?.pendingOrders ?? 0}
            icon={ShoppingBag}
            sub="Awaiting fulfilment"
            color="text-rose-600"
          />
          <StatCard
            title="Pending Bookings"
            value={stats?.pendingBookings ?? 0}
            icon={Star}
            sub="Awaiting confirmation"
            color="text-amber-600"
          />
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Platform Overview</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} barCategoryGap="40%">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {quickLinks.map(({ href, label, icon: Icon }) => (
              <Button key={href} variant="ghost" size="sm" className="w-full justify-start gap-2 h-9" asChild>
                <Link href={href}>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  {label}
                </Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
