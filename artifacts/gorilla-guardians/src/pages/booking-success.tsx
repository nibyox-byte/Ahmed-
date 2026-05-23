import React from 'react';
import { Link, useSearch } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Calendar, Home } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BookingSuccess() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const bookingId = params.get('bookingId');
  const code = params.get('code');

  return (
    <div className="container mx-auto px-4 py-24 max-w-xl text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
        <CheckCircle className="h-20 w-20 mx-auto text-green-500 mb-6" />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h1 className="text-3xl font-serif font-bold mb-3">Booking Confirmed!</h1>
        <p className="text-muted-foreground text-lg mb-6">Your experience has been booked successfully.</p>
        {code && (
          <Card className="mb-6 border-primary/30 bg-primary/5">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground mb-1">Confirmation Code</p>
              <p className="text-2xl font-mono font-bold text-primary">{code}</p>
            </CardContent>
          </Card>
        )}
        <Card className="mb-8 bg-muted">
          <CardContent className="p-6 text-sm text-muted-foreground">
            Check your email for booking details. Our team will contact you 24 hours before your experience with a final confirmation and meeting point details.
          </CardContent>
        </Card>
        <div className="flex gap-3 justify-center">
          <Button asChild><Link href="/bookings"><Calendar className="h-4 w-4 mr-2" /> My Bookings</Link></Button>
          <Button variant="outline" asChild><Link href="/experiences"><Home className="h-4 w-4 mr-2" /> More Experiences</Link></Button>
        </div>
      </motion.div>
    </div>
  );
}
