import React from 'react';
import { Link } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ShoppingBag, Calendar, Heart, Bell, LogOut, Settings, Award } from 'lucide-react';

export default function Profile() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const initials = user.name?.split(' ').map(n => n[0]).join('').toUpperCase() ?? 'U';

  const quickLinks = [
    { href: '/orders', label: 'My Orders', icon: ShoppingBag, desc: 'Track and manage your purchases' },
    { href: '/bookings', label: 'My Bookings', icon: Calendar, desc: 'View your experience bookings' },
    { href: '/wishlist', label: 'Wishlist', icon: Heart, desc: 'Your saved products' },
    { href: '/notifications', label: 'Notifications', icon: Bell, desc: 'Updates and alerts' },
  ];

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      {/* Profile Header */}
      <Card className="mb-8 overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-primary to-accent" />
        <CardContent className="pt-0 pb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end -mt-12 mb-4">
            <Avatar className="h-24 w-24 border-4 border-background">
              <AvatarImage src={user.avatar ?? undefined} />
              <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-2xl font-serif font-bold">{user.name}</h1>
              <p className="text-muted-foreground">{user.email}</p>
            </div>
            <div className="flex gap-2">
              {user.role === 'admin' && (
                <Button variant="outline" asChild>
                  <Link href="/admin"><Settings className="h-4 w-4 mr-1" /> Admin Panel</Link>
                </Button>
              )}
              <Button variant="destructive" onClick={logout}>
                <LogOut className="h-4 w-4 mr-1" /> Logout
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <Award className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium capitalize">{user.role} Account</span>
            <span className="text-sm text-muted-foreground">• Member since {user.createdAt ? new Date(user.createdAt).getFullYear() : 'N/A'}</span>
          </div>
        </CardContent>
      </Card>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {quickLinks.map(link => {
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href}>
              <Card className="cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors h-full">
                <CardContent className="p-6 flex gap-4 items-center">
                  <div className="p-3 rounded-xl bg-primary/10 flex-shrink-0">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{link.label}</h3>
                    <p className="text-sm text-muted-foreground">{link.desc}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <Card className="mt-6 bg-primary/5 border-primary/20">
        <CardContent className="p-6 text-center">
          <p className="text-sm text-muted-foreground">Thank you for supporting Rwanda's mountain gorilla conservation and our local artisan communities. Every purchase and booking makes a difference.</p>
        </CardContent>
      </Card>
    </div>
  );
}
