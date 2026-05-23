import React from 'react';
import { Link, useSearch } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, ShoppingBag, Home } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PaymentSuccess() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const orderId = params.get('orderId');

  return (
    <div className="container mx-auto px-4 py-24 max-w-xl text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
        <CheckCircle className="h-20 w-20 mx-auto text-green-500 mb-6" />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h1 className="text-3xl font-serif font-bold mb-3">Order Confirmed!</h1>
        <p className="text-muted-foreground text-lg mb-2">Your order has been placed successfully.</p>
        {orderId && <p className="text-sm text-muted-foreground mb-8">Order #{orderId}</p>}
        <Card className="mb-8 bg-primary/5 border-primary/20">
          <CardContent className="p-6 text-sm text-muted-foreground">
            Thank you for supporting Rwandan artisans and gorilla conservation. Your purchase directly funds habitat protection and provides sustainable livelihoods.
          </CardContent>
        </Card>
        <div className="flex gap-3 justify-center">
          <Button asChild><Link href={`/orders`}><ShoppingBag className="h-4 w-4 mr-2" /> View Orders</Link></Button>
          <Button variant="outline" asChild><Link href="/"><Home className="h-4 w-4 mr-2" /> Go Home</Link></Button>
        </div>
      </motion.div>
    </div>
  );
}
