import React, { useState } from 'react';
import { useListOrders, useUpdateOrderStatus } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Truck, Package, CheckCircle2, Clock, MapPin, Search, ChevronRight, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

const DELIVERY_STATUSES = ['processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending:         { label: 'Pending',          color: 'bg-gray-100 text-gray-700',    icon: Clock },
  processing:      { label: 'Processing',       color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  packed:          { label: 'Packed',           color: 'bg-orange-100 text-orange-800', icon: Package },
  shipped:         { label: 'Shipped',          color: 'bg-blue-100 text-blue-800',    icon: Truck },
  out_for_delivery:{ label: 'Out for Delivery', color: 'bg-purple-100 text-purple-800', icon: Truck },
  delivered:       { label: 'Delivered',        color: 'bg-green-100 text-green-800',  icon: CheckCircle2 },
  cancelled:       { label: 'Cancelled',        color: 'bg-red-100 text-red-800',      icon: Clock },
};

interface UpdateDialogProps {
  order: any;
  open: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

function UpdateStatusDialog({ order, open, onClose, onUpdated }: UpdateDialogProps) {
  const { toast } = useToast();
  const [newStatus, setNewStatus] = useState(order?.status ?? 'processing');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const resp = await fetch(`/api/deliveries/${order.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          currentLocation: location || undefined,
          description: description || `Status updated to ${newStatus}`,
        }),
      });
      if (!resp.ok) throw new Error('Failed');
      toast({ title: 'Delivery status updated!' });
      onUpdated();
      onClose();
    } catch {
      toast({ title: 'Failed to update status', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Update Delivery — Order #{order.id}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="mb-2 block">Tracking Number</Label>
            <p className="font-mono text-sm text-primary">{order.trackingNumber ?? 'Not assigned'}</p>
          </div>
          <div>
            <Label className="mb-2 block">New Status *</Label>
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DELIVERY_STATUSES.map(s => (
                  <SelectItem key={s} value={s}>
                    {STATUS_CONFIG[s]?.label ?? s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-2 block">Current Location</Label>
            <Input
              placeholder="e.g. Kigali Distribution Center"
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>
          <div>
            <Label className="mb-2 block">Description</Label>
            <Input
              placeholder="Status update note (optional)"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Status'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminDeliveries() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: orders, isLoading, refetch } = useListOrders({});
  const { mutate: updateOrderStatus } = useUpdateOrderStatus();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  const filtered = (orders ?? []).filter((o: any) => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchSearch = !search.trim() || (o.trackingNumber ?? '').toLowerCase().includes(search.toLowerCase()) || String(o.id).includes(search);
    return matchStatus && matchSearch;
  });

  const stats = {
    total: (orders ?? []).length,
    processing: (orders ?? []).filter((o: any) => o.status === 'processing').length,
    shipped: (orders ?? []).filter((o: any) => o.status === 'shipped' || o.status === 'out_for_delivery').length,
    delivered: (orders ?? []).filter((o: any) => o.status === 'delivered').length,
  };

  const parseAddress = (addr: any) => {
    if (!addr) return '—';
    if (typeof addr === 'string') {
      try {
        const parsed = JSON.parse(addr);
        return `${parsed.city ?? ''}, ${parsed.country ?? ''}`.replace(/^, |, $/, '') || addr;
      } catch { return addr; }
    }
    return `${addr.city ?? ''}, ${addr.country ?? ''}`.replace(/^, |, $/, '') || '—';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold">Delivery Management</h1>
          <p className="text-muted-foreground text-sm">{stats.total} total orders</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: stats.total, icon: Package, color: 'text-blue-600' },
          { label: 'Processing', value: stats.processing, icon: Clock, color: 'text-yellow-600' },
          { label: 'In Transit', value: stats.shipped, icon: Truck, color: 'text-purple-600' },
          { label: 'Delivered', value: stats.delivered, icon: CheckCircle2, color: 'text-green-600' },
        ].map(s => {
          const Icon = s.icon;
          return (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-muted ${s.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-xl font-bold">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by order ID or tracking #..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Order</th>
                  <th className="text-left p-4 font-medium">Tracking #</th>
                  <th className="text-left p-4 font-medium">Customer</th>
                  <th className="text-left p-4 font-medium">Ship To</th>
                  <th className="text-left p-4 font-medium">Total</th>
                  <th className="text-left p-4 font-medium">Est. Delivery</th>
                  <th className="text-left p-4 font-medium">Status</th>
                  <th className="text-left p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">No deliveries found</td></tr>
                ) : filtered.map((o: any) => {
                  const cfg = STATUS_CONFIG[o.status] ?? STATUS_CONFIG.processing;
                  const Icon = cfg.icon;
                  return (
                    <tr key={o.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-4 font-mono text-xs font-medium">#{o.id}</td>
                      <td className="p-4">
                        <span className="font-mono text-xs text-primary">{o.trackingNumber ?? '—'}</span>
                      </td>
                      <td className="p-4 text-muted-foreground">{o.userName ?? `User #${o.userId}`}</td>
                      <td className="p-4">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {parseAddress(o.shippingAddress)}
                        </span>
                      </td>
                      <td className="p-4 font-semibold">${o.total?.toFixed(2)}</td>
                      <td className="p-4 text-xs text-muted-foreground">
                        {o.estimatedDelivery ?? '—'}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.color}`}>
                          <Icon className="h-3 w-3" />
                          {cfg.label}
                        </span>
                      </td>
                      <td className="p-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedOrder(o)}
                          className="gap-1"
                        >
                          Update <ChevronRight className="h-3 w-3" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <UpdateStatusDialog
        order={selectedOrder}
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onUpdated={() => queryClient.invalidateQueries({ queryKey: ['/api/orders'] })}
      />
    </div>
  );
}
