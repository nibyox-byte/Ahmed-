import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Search, Send, MessageSquare, Circle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Message {
  id: number;
  from: string;
  email: string;
  subject: string;
  preview: string;
  body: string;
  time: Date;
  read: boolean;
  starred: boolean;
}

const MOCK_MESSAGES: Message[] = [
  {
    id: 1, from: 'Jean-Baptiste Habimana', email: 'jbh@email.com',
    subject: 'Gorilla tracking booking enquiry',
    preview: 'Hi, I am interested in booking a gorilla tracking tour for next March...',
    body: 'Hi, I am interested in booking a gorilla tracking tour for next March with my family of 4. Could you provide pricing and availability for the 2-day package? We are flying in from Brussels.',
    time: new Date(Date.now() - 1000 * 60 * 14), read: false, starred: true,
  },
  {
    id: 2, from: 'Sarah Mitchell', email: 'sarah.m@travelco.com',
    subject: 'Partnership opportunity – travel agency',
    preview: 'We represent a group of eco-tourism travelers and would love to...',
    body: 'We represent a group of eco-tourism travelers and would love to establish a partnership with Gorilla Guardians Village. Our agency sends about 200 clients to Rwanda each year. Please let us know how we can collaborate.',
    time: new Date(Date.now() - 1000 * 60 * 60 * 2), read: false, starred: false,
  },
  {
    id: 3, from: 'Marie Uwimana', email: 'marie.u@example.rw',
    subject: 'Thank you for the wonderful experience',
    preview: 'Just returned from an amazing week with Gorilla Guardians...',
    body: 'Just returned from an amazing week with Gorilla Guardians. The gorilla trek was the highlight of my life. The guides were professional, knowledgeable, and deeply passionate about conservation. I have already recommended your service to 10 friends!',
    time: new Date(Date.now() - 1000 * 60 * 60 * 5), read: true, starred: false,
  },
  {
    id: 4, from: 'David Kimura', email: 'd.kimura@ngo.org',
    subject: 'Conservation collaboration proposal',
    preview: 'Our NGO runs several wildlife conservation programs across...',
    body: 'Our NGO runs several wildlife conservation programs across East Africa. We are looking to partner with community tourism operators in Rwanda to fund ranger training. Could we schedule a call to discuss?',
    time: new Date(Date.now() - 1000 * 60 * 60 * 24), read: true, starred: true,
  },
  {
    id: 5, from: 'Amira Hassan', email: 'amira.h@mail.com',
    subject: 'Artisan products – wholesale enquiry',
    preview: 'I run a boutique in Amsterdam that sells African handcrafted goods...',
    body: 'I run a boutique in Amsterdam that sells African handcrafted goods. I discovered your artisan marketplace and I am very interested in a wholesale arrangement for your hand-woven baskets and carved wooden pieces. Minimum order would be 50 units.',
    time: new Date(Date.now() - 1000 * 60 * 60 * 48), read: true, starred: false,
  },
];

export default function AdminMessages() {
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [selected, setSelected] = useState<Message | null>(null);
  const [search, setSearch] = useState('');
  const [reply, setReply] = useState('');

  const filtered = messages.filter(m =>
    m.from.toLowerCase().includes(search.toLowerCase()) ||
    m.subject.toLowerCase().includes(search.toLowerCase())
  );

  const unreadCount = messages.filter(m => !m.read).length;

  function openMessage(msg: Message) {
    setSelected(msg);
    setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, read: true } : m));
  }

  function sendReply() {
    if (!reply.trim()) return;
    setReply('');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold">Messages</h1>
        <p className="text-muted-foreground mt-1">
          Inbox {unreadCount > 0 && <Badge className="ml-1">{unreadCount} unread</Badge>}
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-220px)]">
        {/* Message List */}
        <Card className="lg:col-span-1 flex flex-col overflow-hidden">
          <CardHeader className="pb-3 border-b shrink-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search messages..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            {filtered.map(msg => (
              <button
                key={msg.id}
                onClick={() => openMessage(msg)}
                className={`w-full text-left px-4 py-3 border-b transition-colors hover:bg-muted/50 ${
                  selected?.id === msg.id ? 'bg-primary/5 border-l-2 border-l-primary' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <Avatar className="h-8 w-8 shrink-0 mt-0.5">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                      {msg.from.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-sm truncate ${!msg.read ? 'font-semibold' : 'font-medium'}`}>
                        {msg.from}
                      </span>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {formatDistanceToNow(msg.time, { addSuffix: false })}
                      </span>
                    </div>
                    <p className={`text-xs truncate mt-0.5 ${!msg.read ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                      {msg.subject}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{msg.preview}</p>
                  </div>
                  {!msg.read && (
                    <Circle className="h-2 w-2 fill-primary text-primary shrink-0 mt-1.5" />
                  )}
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Message Detail */}
        <Card className="lg:col-span-2 flex flex-col overflow-hidden">
          {selected ? (
            <>
              <CardHeader className="border-b shrink-0">
                <CardTitle className="text-base font-semibold">{selected.subject}</CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                      {selected.from.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{selected.from}</span>
                  <span className="text-xs text-muted-foreground">{'<'}{selected.email}{'>'}</span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {formatDistanceToNow(selected.time, { addSuffix: true })}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto py-6">
                <p className="text-sm leading-relaxed">{selected.body}</p>
              </CardContent>
              <div className="border-t p-4 shrink-0">
                <Textarea
                  placeholder={`Reply to ${selected.from}...`}
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                  className="mb-3 resize-none"
                  rows={3}
                />
                <Button onClick={sendReply} disabled={!reply.trim()}>
                  <Send className="mr-2 h-4 w-4" />
                  Send Reply
                </Button>
              </div>
            </>
          ) : (
            <CardContent className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p>Select a message to read</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
