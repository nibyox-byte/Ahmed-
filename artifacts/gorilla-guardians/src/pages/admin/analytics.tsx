import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useGetAdminStats } from '@workspace/api-client-react';
import { TrendingUp, TrendingDown, DollarSign, Users, ShoppingBag, Calendar } from 'lucide-react';
import { useState } from 'react';

const revenueData = [
  { month: 'Jan', revenue: 4200, bookings: 28, orders: 45 },
  { month: 'Feb', revenue: 5800, bookings: 35, orders: 52 },
  { month: 'Mar', revenue: 7200, bookings: 42, orders: 68 },
  { month: 'Apr', revenue: 6100, bookings: 38, orders: 59 },
  { month: 'May', revenue: 8900, bookings: 55, orders: 81 },
  { month: 'Jun', revenue: 11200, bookings: 70, orders: 94 },
  { month: 'Jul', revenue: 13500, bookings: 85, orders: 112 },
  { month: 'Aug', revenue: 12800, bookings: 78, orders: 108 },
  { month: 'Sep', revenue: 9600, bookings: 60, orders: 85 },
  { month: 'Oct', revenue: 10300, bookings: 65, orders: 91 },
  { month: 'Nov', revenue: 14200, bookings: 90, orders: 120 },
  { month: 'Dec', revenue: 16800, bookings: 105, orders: 140 },
];

const categoryData = [
  { name: 'Gorilla Tracking', value: 38 },
  { name: 'Cultural Tours', value: 24 },
  { name: 'Handicrafts', value: 18 },
  { name: 'Accommodation', value: 12 },
  { name: 'Events', value: 8 },
];

const COLORS = ['hsl(142 68% 34%)', 'hsl(45 93% 47%)', 'hsl(25 92% 52%)', 'hsl(200 80% 45%)', 'hsl(280 65% 50%)'];

const topProducts = [
  { name: 'Gorilla Tracking (3 Days)', revenue: 24500, growth: 12 },
  { name: 'Rwandan Coffee Gift Set', revenue: 8200, growth: 8 },
  { name: 'Cultural Village Tour', revenue: 6800, growth: -3 },
  { name: 'Hand-woven Baskets', revenue: 5400, growth: 22 },
  { name: 'Canopy Walk Experience', revenue: 4100, growth: 5 },
];

interface StatCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ElementType;
  description: string;
}

function StatCard({ title, value, change, icon: Icon, description }: StatCardProps) {
  const isPositive = change >= 0;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center gap-1 mt-1">
          {isPositive ? (
            <TrendingUp className="h-3.5 w-3.5 text-green-500" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 text-destructive" />
          )}
          <span className={`text-xs font-medium ${isPositive ? 'text-green-500' : 'text-destructive'}`}>
            {isPositive ? '+' : ''}{change}%
          </span>
          <span className="text-xs text-muted-foreground">{description}</span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminAnalytics() {
  const { data: stats } = useGetAdminStats();
  const [period, setPeriod] = useState('12m');

  const filtered = period === '6m' ? revenueData.slice(-6) : period === '3m' ? revenueData.slice(-3) : revenueData;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold">Analytics</h1>
          <p className="text-muted-foreground mt-1">Revenue, bookings, and growth insights</p>
        </div>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3m">Last 3 months</SelectItem>
            <SelectItem value="6m">Last 6 months</SelectItem>
            <SelectItem value="12m">Last 12 months</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={`$${(stats?.totalRevenue ?? 120600).toLocaleString()}`}
          change={14}
          icon={DollarSign}
          description="vs last period"
        />
        <StatCard
          title="Total Bookings"
          value={(stats?.totalBookings ?? 751).toLocaleString()}
          change={9}
          icon={Calendar}
          description="vs last period"
        />
        <StatCard
          title="Total Orders"
          value={(stats?.totalOrders ?? 1055).toLocaleString()}
          change={11}
          icon={ShoppingBag}
          description="vs last period"
        />
        <StatCard
          title="Active Users"
          value={(stats?.totalUsers ?? 384).toLocaleString()}
          change={-2}
          icon={Users}
          description="vs last period"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue Over Time</CardTitle>
            <CardDescription>Monthly revenue trend</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={filtered}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(142 68% 34%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(142 68% 34%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" className="text-xs fill-muted-foreground" tick={{ fontSize: 12 }} />
                <YAxis className="text-xs fill-muted-foreground" tick={{ fontSize: 12 }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="hsl(142 68% 34%)" strokeWidth={2} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue by Category</CardTitle>
            <CardDescription>Sales distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => [`${v}%`, 'Share']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-2">
              {categoryData.map((item, i) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-medium">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Bookings vs Orders</CardTitle>
            <CardDescription>Monthly comparison</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={filtered}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="bookings" name="Bookings" fill="hsl(142 68% 34%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="orders" name="Orders" fill="hsl(45 93% 47%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Performing Products</CardTitle>
            <CardDescription>By revenue this period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topProducts.map((p) => (
                <div key={p.name} className="flex items-center justify-between">
                  <div className="flex-1 min-w-0 mr-4">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">${p.revenue.toLocaleString()} revenue</p>
                  </div>
                  <Badge variant={p.growth >= 0 ? 'default' : 'destructive'} className="shrink-0">
                    {p.growth >= 0 ? '+' : ''}{p.growth}%
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
