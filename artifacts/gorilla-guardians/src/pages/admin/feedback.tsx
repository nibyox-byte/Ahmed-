import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Star, Search, ThumbsUp, ThumbsDown, MessageCircle, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Feedback {
  id: number;
  user: string;
  type: 'experience' | 'product' | 'support' | 'platform';
  subject: string;
  rating: number;
  comment: string;
  status: 'pending' | 'reviewed' | 'responded';
  time: Date;
  sentiment: 'positive' | 'neutral' | 'negative';
}

const FEEDBACK: Feedback[] = [
  { id: 1, user: 'Alice Niyonzima', type: 'experience', subject: 'Gorilla Tracking Tour', rating: 5, comment: 'Absolutely life-changing experience! The guides were incredibly knowledgeable and passionate about conservation. Would recommend to everyone.', status: 'reviewed', time: new Date(Date.now() - 1000 * 60 * 30), sentiment: 'positive' },
  { id: 2, user: 'Tom Bergman', type: 'product', subject: 'Hand-woven Basket', rating: 4, comment: 'Beautiful quality basket, exactly as shown. Delivery took a bit longer than expected, but very happy with the product itself.', status: 'pending', time: new Date(Date.now() - 1000 * 60 * 90), sentiment: 'positive' },
  { id: 3, user: 'Fatima Okonkwo', type: 'support', subject: 'Booking cancellation', rating: 2, comment: 'The cancellation process was confusing and it took 3 days to get a response. The staff was polite once we connected, but the wait was frustrating.', status: 'responded', time: new Date(Date.now() - 1000 * 60 * 60 * 3), sentiment: 'negative' },
  { id: 4, user: 'Luca Ferrari', type: 'experience', subject: 'Cultural Village Tour', rating: 5, comment: 'Genuinely authentic experience. The community members were warm and welcoming. Learned so much about Rwandan culture and history.', status: 'pending', time: new Date(Date.now() - 1000 * 60 * 60 * 6), sentiment: 'positive' },
  { id: 5, user: 'Jane Muhoozi', type: 'platform', subject: 'Website usability', rating: 3, comment: "The booking flow could be clearer. I wasn't sure which dates were available until the last step. Would appreciate a visible calendar upfront.", status: 'pending', time: new Date(Date.now() - 1000 * 60 * 60 * 12), sentiment: 'neutral' },
  { id: 6, user: 'Marcus Reid', type: 'product', subject: 'Rwandan Coffee Set', rating: 5, comment: 'The coffee is exceptional! Rich flavour and beautiful packaging. Ordered as a gift and the recipient was thrilled. Will definitely order again.', status: 'reviewed', time: new Date(Date.now() - 1000 * 60 * 60 * 24), sentiment: 'positive' },
];

const sentimentColors = {
  positive: 'text-green-600 bg-green-50 border-green-200',
  neutral: 'text-amber-600 bg-amber-50 border-amber-200',
  negative: 'text-red-600 bg-red-50 border-red-200',
};

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  reviewed: 'bg-blue-100 text-blue-800',
  responded: 'bg-green-100 text-green-800',
};

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={`h-3.5 w-3.5 ${i <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
      ))}
    </div>
  );
}

export default function AdminFeedback() {
  const [filter, setFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const stats = {
    total: FEEDBACK.length,
    positive: FEEDBACK.filter(f => f.sentiment === 'positive').length,
    negative: FEEDBACK.filter(f => f.sentiment === 'negative').length,
    avg: (FEEDBACK.reduce((s, f) => s + f.rating, 0) / FEEDBACK.length).toFixed(1),
  };

  const filtered = FEEDBACK.filter(f => {
    if (filter !== 'all' && f.type !== filter) return false;
    if (statusFilter !== 'all' && f.status !== statusFilter) return false;
    if (search && !f.user.toLowerCase().includes(search.toLowerCase()) && !f.subject.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Feedback</h1>
        <p className="text-muted-foreground mt-1">Customer reviews, ratings, and suggestions</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total Feedback', value: stats.total, icon: MessageCircle, color: 'text-primary' },
          { label: 'Average Rating', value: `${stats.avg} / 5`, icon: Star, color: 'text-amber-500' },
          { label: 'Positive', value: stats.positive, icon: ThumbsUp, color: 'text-green-600' },
          { label: 'Needs Attention', value: stats.negative, icon: ThumbsDown, color: 'text-destructive' },
        ].map(item => (
          <Card key={item.label}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="text-2xl font-bold mt-1">{item.value}</p>
                </div>
                <item.icon className={`h-8 w-8 ${item.color} opacity-70`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search feedback..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-40"><SelectValue placeholder="All types" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="experience">Experiences</SelectItem>
                <SelectItem value="product">Products</SelectItem>
                <SelectItem value="support">Support</SelectItem>
                <SelectItem value="platform">Platform</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40"><SelectValue placeholder="All statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="reviewed">Reviewed</SelectItem>
                <SelectItem value="responded">Responded</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {filtered.map(fb => (
            <div key={fb.id} className="border rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary/10 text-primary text-sm">{fb.user.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">{fb.user}</p>
                    <p className="text-xs text-muted-foreground">{fb.subject} · {formatDistanceToNow(fb.time, { addSuffix: true })}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <RatingStars rating={fb.rating} />
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${sentimentColors[fb.sentiment]}`}>
                    {fb.sentiment}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[fb.status]}`}>
                    {fb.status}
                  </span>
                  <Badge variant="outline" className="text-xs capitalize">{fb.type}</Badge>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed pl-12">{fb.comment}</p>
              {fb.status === 'pending' && (
                <div className="flex gap-2 pl-12">
                  <Button size="sm" variant="outline">Mark Reviewed</Button>
                  <Button size="sm">Respond</Button>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
