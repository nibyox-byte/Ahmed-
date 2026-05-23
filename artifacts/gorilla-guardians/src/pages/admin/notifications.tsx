import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Bell, Send, Users, Calendar, ShoppingBag, Megaphone, Check, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface SentNotification {
  id: number;
  title: string;
  message: string;
  audience: string;
  type: string;
  sentAt: Date;
  recipients: number;
}

const SENT: SentNotification[] = [
  { id: 1, title: 'New Gorilla Trek Dates Available', message: 'We have opened new gorilla trekking slots for the dry season. Book now before they fill up!', audience: 'all', type: 'announcement', sentAt: new Date(Date.now() - 1000 * 60 * 60 * 2), recipients: 342 },
  { id: 2, title: 'Your Order Has Shipped', message: 'Order #1042 has been dispatched and will arrive in 3–5 business days.', audience: 'customers', type: 'order', sentAt: new Date(Date.now() - 1000 * 60 * 60 * 5), recipients: 1 },
  { id: 3, title: 'Flash Sale – 20% Off Artisan Products', message: 'This weekend only: enjoy 20% off all handcrafted products. Discount applied at checkout.', audience: 'customers', type: 'promotion', sentAt: new Date(Date.now() - 1000 * 60 * 60 * 24), recipients: 219 },
  { id: 4, title: 'Booking Reminder', message: "Don't forget: your gorilla tracking experience is tomorrow at 6:00 AM. Please be at the park gate 30 minutes early.", audience: 'customers', type: 'reminder', sentAt: new Date(Date.now() - 1000 * 60 * 60 * 36), recipients: 8 },
];

const typeColors: Record<string, string> = {
  announcement: 'bg-blue-100 text-blue-800',
  order: 'bg-green-100 text-green-800',
  promotion: 'bg-amber-100 text-amber-800',
  reminder: 'bg-purple-100 text-purple-800',
};

export default function AdminNotifications() {
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState('all');
  const [type, setType] = useState('announcement');
  const [sending, setSending] = useState(false);

  async function handleSend() {
    if (!title.trim() || !message.trim()) {
      toast({ title: 'Missing fields', description: 'Please fill in the title and message.', variant: 'destructive' });
      return;
    }
    setSending(true);
    await new Promise(r => setTimeout(r, 1200));
    setSending(false);
    toast({ title: 'Notification sent!', description: `Sent to ${audience === 'all' ? 'all users' : audience}` });
    setTitle('');
    setMessage('');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Notifications</h1>
        <p className="text-muted-foreground mt-1">Broadcast messages to customers and staff</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Send className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Sent this month</p>
              <p className="text-2xl font-bold">24</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total recipients</p>
              <p className="text-2xl font-bold">1,284</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Check className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg open rate</p>
              <p className="text-2xl font-bold">68%</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="compose">
        <TabsList>
          <TabsTrigger value="compose"><Megaphone className="h-4 w-4 mr-1.5" />Compose</TabsTrigger>
          <TabsTrigger value="history"><Clock className="h-4 w-4 mr-1.5" />History</TabsTrigger>
        </TabsList>

        <TabsContent value="compose" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Send Notification</CardTitle>
              <CardDescription>Broadcast to customers or staff</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Audience</Label>
                  <Select value={audience} onValueChange={setAudience}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="customers">Customers Only</SelectItem>
                      <SelectItem value="staff">Staff Only</SelectItem>
                      <SelectItem value="artisans">Artisans Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Notification Type</Label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="announcement">Announcement</SelectItem>
                      <SelectItem value="promotion">Promotion</SelectItem>
                      <SelectItem value="reminder">Reminder</SelectItem>
                      <SelectItem value="order">Order Update</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Title</Label>
                <Input placeholder="Notification title..." value={title} onChange={e => setTitle(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Message</Label>
                <Textarea placeholder="Write your message..." value={message} onChange={e => setMessage(e.target.value)} rows={4} className="resize-none" />
              </div>
              <div className="flex justify-end">
                <Button onClick={handleSend} disabled={sending}>
                  {sending ? (
                    <><Clock className="mr-2 h-4 w-4 animate-spin" />Sending...</>
                  ) : (
                    <><Send className="mr-2 h-4 w-4" />Send Notification</>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification History</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {SENT.map(n => (
                <div key={n.id} className="border rounded-xl p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[n.type]}`}>{n.type}</span>
                        <span className="text-xs text-muted-foreground">{formatDistanceToNow(n.sentAt, { addSuffix: true })}</span>
                      </div>
                      <p className="font-medium text-sm">{n.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{n.message}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold">{n.recipients.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">recipients</p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
