import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, Search, MapPin, Clock, CheckCircle2, Truck, TreePine, AlertCircle } from 'lucide-react';
import { Link } from 'wouter';

interface TrackingEvent {
  status: string;
  description: string;
  location?: string | null;
  timestamp: string;
}

interface DeliveryData {
  id: number;
  orderId: number;
  status: string;
  trackingNumber: string | null;
  estimatedDelivery: string | null;
  currentLocation: string | null;
  timeline: TrackingEvent[];
}

const STATUS_STEPS = ['processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

const statusConfig: Record<string, { label: string; color: string; bgDark: string; icon: React.ElementType }> = {
  processing:       { label: 'Processing',       color: 'bg-yellow-100 text-yellow-800 border-yellow-200',  bgDark: 'bg-yellow-500',  icon: Clock },
  packed:           { label: 'Packed',           color: 'bg-orange-100 text-orange-800 border-orange-200', bgDark: 'bg-orange-500',  icon: Package },
  shipped:          { label: 'Shipped',          color: 'bg-blue-100 text-blue-800 border-blue-200',       bgDark: 'bg-blue-500',    icon: Truck },
  out_for_delivery: { label: 'Out for Delivery', color: 'bg-purple-100 text-purple-800 border-purple-200', bgDark: 'bg-purple-500',  icon: Truck },
  delivered:        { label: 'Delivered',        color: 'bg-green-100 text-green-800 border-green-200',    bgDark: 'bg-green-500',   icon: CheckCircle2 },
};

function getStepIndex(status: string) {
  const idx = STATUS_STEPS.indexOf(status);
  return idx >= 0 ? idx : 0;
}

function DeliveryResult({ data }: { data: DeliveryData }) {
  const currentStep = getStepIndex(data.status);
  const cfg = statusConfig[data.status] ?? statusConfig.processing;
  const Icon = cfg.icon;
  const reversedTimeline = [...data.timeline].reverse();

  return (
    <div className="space-y-6">
      <Card className="shadow-md">
        <CardHeader>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <CardTitle className="text-base">Tracking #{data.trackingNumber ?? `ORDER-${data.orderId}`}</CardTitle>
              {data.estimatedDelivery && (
                <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Est. delivery: {new Date(data.estimatedDelivery).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
              )}
              {data.currentLocation && (
                <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {data.currentLocation}
                </p>
              )}
            </div>
            <span className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border font-medium ${cfg.color}`}>
              <Icon className="h-3.5 w-3.5" />
              {cfg.label}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {/* Progress Steps */}
          <div className="relative mb-10 px-4">
            <div className="absolute top-4 left-4 right-4 h-0.5 bg-border" />
            <div
              className="absolute top-4 left-4 h-0.5 bg-primary transition-all"
              style={{ width: `${STATUS_STEPS.length > 1 ? (currentStep / (STATUS_STEPS.length - 1)) * 100 : 0}%`, right: 'auto', maxWidth: 'calc(100% - 2rem)' }}
            />
            <div className="relative flex justify-between">
              {STATUS_STEPS.map((step, i) => {
                const stepCfg = statusConfig[step];
                const StepIcon = stepCfg.icon;
                const done = i <= currentStep;
                const current = i === currentStep;
                return (
                  <div key={step} className="flex flex-col items-center gap-2">
                    <div className={`h-8 w-8 rounded-full border-2 flex items-center justify-center z-10 transition-all ${
                      done
                        ? 'bg-primary border-primary text-primary-foreground'
                        : 'bg-background border-border text-muted-foreground'
                    } ${current ? 'ring-4 ring-primary/20' : ''}`}>
                      <StepIcon className="h-3.5 w-3.5" />
                    </div>
                    <span className={`text-xs font-medium text-center leading-tight hidden sm:block max-w-[64px] ${done ? 'text-primary' : 'text-muted-foreground'}`}>
                      {stepCfg.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timeline */}
          {reversedTimeline.length > 0 && (
            <div className="space-y-0">
              <h3 className="text-sm font-semibold mb-4">Tracking History</h3>
              {reversedTimeline.map((event, i) => {
                const evCfg = statusConfig[event.status] ?? statusConfig.processing;
                const EvIcon = evCfg.icon;
                const isLatest = i === 0;
                return (
                  <div key={i} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 border ${
                        isLatest ? 'bg-primary border-primary text-primary-foreground' : 'bg-muted border-border text-muted-foreground'
                      }`}>
                        <EvIcon className="h-3.5 w-3.5" />
                      </div>
                      {i < reversedTimeline.length - 1 && <div className="w-px flex-1 min-h-[2rem] bg-border my-1" />}
                    </div>
                    <div className="pb-5 flex-1">
                      <p className={`text-sm font-medium ${isLatest ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {event.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-1">
                        {event.location && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" />{event.location}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {new Date(event.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="text-center">
        <Button variant="outline" asChild>
          <Link href="/orders">View All Orders</Link>
        </Button>
      </div>
    </div>
  );
}

export default function Tracking() {
  const [input, setInput] = useState('');
  const [orderId, setOrderId] = useState<number | null>(null);
  const [delivery, setDelivery] = useState<DeliveryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleTrack() {
    const val = input.trim();
    if (!val) return;

    setLoading(true);
    setError('');
    setDelivery(null);

    try {
      let oid: number | null = null;

      if (/^\d+$/.test(val)) {
        oid = parseInt(val, 10);
      } else {
        const ordersResp = await fetch('/api/orders');
        if (ordersResp.ok) {
          const orders: any[] = await ordersResp.json();
          const matched = orders.find(o => (o.trackingNumber ?? '').toUpperCase() === val.toUpperCase());
          if (matched) oid = matched.id;
        }
      }

      if (!oid) {
        setError('No delivery found for that tracking number or order ID. Check your order confirmation email.');
        setLoading(false);
        return;
      }

      setOrderId(oid);
      const resp = await fetch(`/api/deliveries/${oid}`);
      if (!resp.ok) {
        setError('Delivery information not found. Please check your tracking number and try again.');
        setLoading(false);
        return;
      }
      const data: DeliveryData = await resp.json();
      setDelivery(data);
    } catch {
      setError('Failed to fetch tracking information. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground py-14">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center mb-4">
            <div className="h-14 w-14 rounded-2xl bg-white/20 flex items-center justify-center">
              <Package className="h-7 w-7" />
            </div>
          </div>
          <h1 className="text-3xl font-serif font-bold mb-2">Track Your Order</h1>
          <p className="text-white/80 text-sm">Enter your order ID or tracking number for real-time delivery updates</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <Card className="mb-6 shadow-md">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Order ID (e.g. 42) or tracking # (GGD-...)"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleTrack()}
                  className="pl-9 font-mono text-sm"
                />
              </div>
              <Button onClick={handleTrack} disabled={!input.trim() || loading}>
                {loading ? 'Tracking...' : 'Track'}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-3 text-center">
              Find your order ID or tracking number in your{' '}
              <Link href="/orders" className="text-primary hover:underline">order history</Link>
            </p>
          </CardContent>
        </Card>

        {loading && (
          <div className="space-y-4">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        )}

        {error && !loading && (
          <Card className="border-destructive/30 bg-destructive/5">
            <CardContent className="p-6 flex gap-3 items-start">
              <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-destructive text-sm">Tracking not found</p>
                <p className="text-sm text-muted-foreground mt-1">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {delivery && !loading && <DeliveryResult data={delivery} />}

        {!delivery && !loading && !error && (
          <Card className="border-dashed bg-muted/20">
            <CardContent className="py-12 text-center">
              <Truck className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
              <p className="text-muted-foreground text-sm">Enter your tracking details above to see delivery status</p>
              <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
                {[
                  'Free delivery on orders over $50',
                  'Ships within 1–2 business days',
                  'Eco-friendly packaging',
                ].map(text => (
                  <span key={text} className="flex items-center gap-1">
                    <TreePine className="h-3 w-3 text-primary" />{text}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
