import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  MapPin, 
  Calendar, 
  Users, 
  Truck, 
  Star,
  LogOut,
  Palette,
  Ticket,
  BarChart3,
  MessageSquare,
  Settings,
  Bell,
  ThumbsUp,
  BookOpen,
  Menu,
  X,
  TreePine,
  ChevronRight,
  User
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import type { UserRole } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface NavLink {
  href: string;
  label: string;
  icon: React.ElementType;
  roles?: UserRole[];
  badge?: string;
}

const NAV_LINKS: NavLink[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3, roles: ['super_admin', 'admin'] },
  { href: '/admin/products', label: 'Products', icon: ShoppingBag },
  { href: '/admin/experiences', label: 'Experiences', icon: MapPin },
  { href: '/admin/bookings', label: 'Bookings', icon: Calendar },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/deliveries', label: 'Deliveries', icon: Truck },
  { href: '/admin/artisans', label: 'Artisans', icon: Palette },
  { href: '/admin/events', label: 'Events', icon: Ticket },
  { href: '/admin/stories', label: 'Stories', icon: BookOpen },
  { href: '/admin/reviews', label: 'Reviews', icon: Star },
  { href: '/admin/users', label: 'Users', icon: Users, roles: ['super_admin', 'admin'] },
  { href: '/admin/notifications', label: 'Notifications', icon: Bell },
  { href: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { href: '/admin/feedback', label: 'Feedback', icon: ThumbsUp },
  { href: '/admin/settings', label: 'Settings', icon: Settings, roles: ['super_admin', 'admin'] },
];

function RoleBadge({ role }: { role: UserRole }) {
  const config: Record<UserRole, { label: string; className: string }> = {
    super_admin: { label: 'Super Admin', className: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
    admin: { label: 'Admin', className: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
    staff: { label: 'Staff', className: 'bg-green-500/20 text-green-300 border-green-500/30' },
    artisan: { label: 'Artisan', className: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
    customer: { label: 'Customer', className: 'bg-gray-500/20 text-gray-300 border-gray-500/30' },
  };
  const c = config[role];
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${c.className}`}>
      {c.label}
    </span>
  );
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { logout, user, role } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleLinks = NAV_LINKS.filter(link => {
    if (!link.roles) return true;
    return role && link.roles.includes(role);
  });

  const SidebarContent = () => (
    <>
      <div className="flex h-14 items-center border-b border-sidebar-border px-5 gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <TreePine className="h-4 w-4 text-white" />
        </div>
        <Link href="/" className="font-serif font-bold text-sidebar-foreground text-sm">
          Gorilla Guardians
        </Link>
      </div>

      <div className="px-4 py-3 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary/20 text-primary text-xs">
              {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sidebar-foreground text-sm font-medium truncate">{user?.name ?? 'User'}</p>
            {role && <RoleBadge role={role} />}
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-3">
        <div className="px-3 space-y-0.5">
          {visibleLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location === link.href || 
              (link.href !== '/admin' && location.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all group ${
                  isActive 
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground' 
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{link.label}</span>
                {isActive && <ChevronRight className="h-3 w-3 opacity-60" />}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-sidebar-border p-3 space-y-1">
        <Link
          href="/profile"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-all"
        >
          <User className="h-4 w-4" />
          My Profile
        </Link>
        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/70 hover:bg-destructive/20 hover:text-destructive transition-all"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 w-60 hidden md:flex flex-col bg-sidebar border-r border-sidebar-border">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-30 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 inset-y-0 w-60 flex flex-col bg-sidebar border-r border-sidebar-border">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:pl-60 min-h-screen">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b bg-background sticky top-0 z-10">
          <Button variant="ghost" size="sm" onClick={() => setMobileOpen(true)} className="p-2">
            <Menu className="h-5 w-5" />
          </Button>
          <span className="font-serif font-bold text-primary text-sm">Gorilla Guardians Admin</span>
        </div>

        <div className="p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
