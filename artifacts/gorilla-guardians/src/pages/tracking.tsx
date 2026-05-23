import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useGetDelivery } from '@workspace/api-client-react';
import { Package, Search, MapPin, Clock, CheckCircle2, Truck, AlertCircle, TreePine } from 'lucide-react';
import { Link } from 'wouter';

interface TrackingEvent {
  status: string;
  description: string;
  location: string;
  timestamp: string;
}

const STATUS_STEPS = ['processing', 'shipped', 'in_transit', 'out_for_delivery', 'delivered'];

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  processing: { label: 'Processing', color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: Clock },
  shipped: { label: 'Shipped', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Package },
  in_transit: { label: 'In Transit', color: 'bg-indigo-100 text-indigo-800 border-indigo-200', icon: Truck },
  out_for_delivery: { label: 'Out for Delivery', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle2 },
};

function MockDeliveryResult({ trackingNum }: { trackingNum: string }) {
  const currentStep = 2;
  const currentStatus = STATUS_STEPS[currentStep];
  const config = statusConfig[currentStatus];
  const Icon = config.icon;

  const events: TrackingEvent[] = [
    { status: 'in_transit', description: 'Package in transit to Kigali Distribution Hub', location: 'Musanze, Rwanda', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString() },
    { status: 'shipped', description: 'Package picked up by carrier', location: 'Gorilla Village Store, Kinigi', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString() },
    { status: 'processing', description: 'Order confirmed and packaging started', location: 'Gorilla Village Warehouse', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-base">Tracking #{trackingNum}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">Estimated delivery: 2–4 business days</p>
            </div>
            <span className={`text-sm px-3 py-1 rounded-full border font-medium ${config.color}`}>
              <Icon className="h-3.5 w-3.5 inline mr-1.5" />
              {config.label}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {/* Progress Bar */}
          <div className="relative mb-8">
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-border" />
            <div
              className="absolute top-4 left-0 h-0.5 bg-primary transition-all"
              style={{ width: `${(currentStep / (STATUS_STEPS.length - 1)) * 100}%` }}
            />
            <div className="relative flex justify-between">
              {STATUS_STEPS.map((step, i) => {
                const stepConfig = statusConfig[step];
                const StepIcon = stepConfig.icon;
                const done = i <= currentStep;
                return (
                  <div key={step} className="flex flex-col items-center gap-2">
                    <div className={`h-8 w-8 rounded-full border-2 flex items-center justify-center z-10 transition-colors ${
                      done ? 'bg-primary border-primary text-white' : 'bg-background border-border text-muted-foreground'
                    }`}>
                      <StepIcon className="h-4 w-4" />
                    </div>
                    <span className={`text-xs font-medium hidden md:block ${done ? 'text-primary' : 'text-muted-foreground'}`}>
                      {stepConfig.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tracking Events */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Tracking History</h3>
            {events.map((event, i) => {
              const evConfig = statusConfig[event.status];
              const EvIcon = evConfig.icon;
              return (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`h-8 w-8 rounded-full border flex items-center justify-center shrink-0 ${
                      i === 0 ? 'bg-primary border-primary text-white' : 'bg-muted border-border text-muted-foreground'
                    }`}>
                      <EvIcon className="h-3.5 w-3.5" />
                    </div>
                    {i < events.length - 1 && <div className="w-px h-8 bg-border mt-1" />}
                  </div>
                  <div className="pb-4">
                    <p className={`text-sm font-medium ${i === 0 ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {event.description}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />{event.location}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(event.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Tracking() {
  const [input, setInput] = useState('');
  const [trackingNum, setTrackingNum] = useState('');

  function handleTrack() {
    if (input.trim()) setTrackingNum(input.trim().toUpperCase());
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center mb-4">
            <div className="h-14 w-14 rounded-2xl bg-white/20 flex items-center justify-center">
              <Package className="h-7 w-7" />
            </div>
          </div>
          <h1 className="text-3xl font-serif font-bold mb-2">Track Your Order</h1>
          <p className="text-white/80 text-sm">Enter your tracking number to get real-time delivery updates</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <Card className="mb-6 shadow-md">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Enter tracking number (e.g. GGV-12345)"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleTrack()}
                  className="pl-9 font-mono text-sm"
                />
              </div>
              <Button onClick={handleTrack} disabled={!input.trim()}>
                Track
              </Button>
            </div>
            {!trackingNum && (
              <p className="text-xs text-muted-foreground mt-3 text-center">
                Your tracking number can be found in your order confirmation email or{' '}
                <Link href="/orders" className="text-primary hover:underline">order history</Link>
              </p>
            )}
          </CardContent>
        </Card>

        {trackingNum ? (
          <MockDeliveryResult trackingNum={trackingNum} />
        ) : (
          <Card className="border-dashed bg-muted/20">
            <CardContent className="py-12 text-center">
              <Truck className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
              <p className="text-muted-foreground text-sm">Enter your tracking number above to see delivery status</p>
              <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
                {['Free delivery on orders over $50', 'Ships within 1–2 business days', 'Eco-friendly packaging'].map(text => (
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
