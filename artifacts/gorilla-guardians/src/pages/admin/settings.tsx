import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Save, Globe, Bell, Shield, CreditCard, Mail, Leaf } from 'lucide-react';

export default function AdminSettings() {
  const { toast } = useToast();
  const [siteName, setSiteName] = useState('Gorilla Guardians Village');
  const [siteDesc, setSiteDesc] = useState('Authentic Rwanda community tourism, cultural experiences, and gorilla conservation.');
  const [contactEmail, setContactEmail] = useState('hello@gorillaguardians.rw');
  const [currency, setCurrency] = useState('USD');
  const [timezone, setTimezone] = useState('Africa/Kigali');
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(false);
  const [bookingConfirm, setBookingConfirm] = useState(true);
  const [orderConfirm, setOrderConfirm] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);

  function save(section: string) {
    toast({ title: `${section} settings saved`, description: 'Changes will take effect immediately.' });
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-serif font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Configure platform preferences and behaviour</p>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="w-full md:w-auto">
          <TabsTrigger value="general"><Globe className="h-4 w-4 mr-1.5" />General</TabsTrigger>
          <TabsTrigger value="notifications"><Bell className="h-4 w-4 mr-1.5" />Notifications</TabsTrigger>
          <TabsTrigger value="security"><Shield className="h-4 w-4 mr-1.5" />Security</TabsTrigger>
          <TabsTrigger value="payments"><CreditCard className="h-4 w-4 mr-1.5" />Payments</TabsTrigger>
          <TabsTrigger value="conservation"><Leaf className="h-4 w-4 mr-1.5" />Conservation</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Site Information</CardTitle>
              <CardDescription>Basic details displayed to visitors</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label>Site Name</Label>
                <Input value={siteName} onChange={e => setSiteName(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Site Description</Label>
                <Textarea value={siteDesc} onChange={e => setSiteDesc(e.target.value)} rows={3} className="resize-none" />
              </div>
              <div className="grid gap-2">
                <Label>Contact Email</Label>
                <Input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Default Currency</Label>
                  <Select value={currency} onValueChange={setCurrency}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD – US Dollar</SelectItem>
                      <SelectItem value="RWF">RWF – Rwandan Franc</SelectItem>
                      <SelectItem value="EUR">EUR – Euro</SelectItem>
                      <SelectItem value="GBP">GBP – British Pound</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Timezone</Label>
                  <Select value={timezone} onValueChange={setTimezone}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Africa/Kigali">Africa/Kigali (UTC+2)</SelectItem>
                      <SelectItem value="UTC">UTC</SelectItem>
                      <SelectItem value="Europe/London">Europe/London</SelectItem>
                      <SelectItem value="America/New_York">America/New_York</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Maintenance Mode</p>
                  <p className="text-xs text-muted-foreground">Temporarily take the site offline</p>
                </div>
                <Switch checked={maintenanceMode} onCheckedChange={setMaintenanceMode} />
              </div>
              <Button onClick={() => save('General')}><Save className="mr-2 h-4 w-4" />Save General Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Control when and how notifications are sent</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {[
                { label: 'Email Notifications', desc: 'Send notifications via email', value: emailNotifs, set: setEmailNotifs },
                { label: 'SMS Notifications', desc: 'Send notifications via SMS (MTN/Airtel Rwanda)', value: smsNotifs, set: setSmsNotifs },
                { label: 'Booking Confirmation', desc: 'Notify customers when bookings are confirmed', value: bookingConfirm, set: setBookingConfirm },
                { label: 'Order Confirmation', desc: 'Notify customers when orders are placed', value: orderConfirm, set: setOrderConfirm },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch checked={item.value} onCheckedChange={item.set} />
                </div>
              ))}
              <Separator />
              <div className="grid gap-2">
                <Label>Admin Notification Email</Label>
                <Input type="email" defaultValue="admin@gorillaguardians.rw" />
                <p className="text-xs text-muted-foreground">New orders, bookings, and alerts sent here</p>
              </div>
              <Button onClick={() => save('Notification')}><Save className="mr-2 h-4 w-4" />Save Notification Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Protect your platform and user data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Two-Factor Authentication</p>
                  <p className="text-xs text-muted-foreground">Require 2FA for all admin accounts</p>
                </div>
                <Switch checked={twoFactor} onCheckedChange={setTwoFactor} />
              </div>
              <Separator />
              <div className="grid gap-2">
                <Label>Session Timeout (minutes)</Label>
                <Input type="number" defaultValue="60" className="w-32" />
              </div>
              <div className="grid gap-2">
                <Label>Max Login Attempts</Label>
                <Input type="number" defaultValue="5" className="w-32" />
              </div>
              <Button onClick={() => save('Security')}><Save className="mr-2 h-4 w-4" />Save Security Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment Configuration</CardTitle>
              <CardDescription>Mobile money and card payment settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'MTN Mobile Money', desc: 'Accept MTN MoMo payments' },
                { label: 'Airtel Money', desc: 'Accept Airtel Money payments' },
                { label: 'Visa / Mastercard', desc: 'Accept card payments via Flutterwave' },
                { label: 'Cash on Delivery', desc: 'Allow cash payment on delivery' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              ))}
              <Separator />
              <div className="grid gap-2">
                <Label>Transaction Fee (%)</Label>
                <Input type="number" defaultValue="2.5" step="0.1" className="w-32" />
              </div>
              <Button onClick={() => save('Payment')}><Save className="mr-2 h-4 w-4" />Save Payment Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conservation" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Conservation Fund Settings</CardTitle>
              <CardDescription>Configure how revenue is allocated to gorilla conservation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label>Conservation Fund Percentage</Label>
                <div className="flex items-center gap-2">
                  <Input type="number" defaultValue="10" min="0" max="50" className="w-28" />
                  <span className="text-sm text-muted-foreground">% of each booking</span>
                </div>
                <p className="text-xs text-muted-foreground">Funds go to the Rwanda Wildlife Fund for gorilla habitat protection</p>
              </div>
              <div className="grid gap-2">
                <Label>Community Fund Percentage</Label>
                <div className="flex items-center gap-2">
                  <Input type="number" defaultValue="5" min="0" max="30" className="w-28" />
                  <span className="text-sm text-muted-foreground">% for local community projects</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Show Conservation Impact</p>
                  <p className="text-xs text-muted-foreground">Display conservation stats to customers at checkout</p>
                </div>
                <Switch defaultChecked />
              </div>
              <Button onClick={() => save('Conservation')}><Save className="mr-2 h-4 w-4" />Save Conservation Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
