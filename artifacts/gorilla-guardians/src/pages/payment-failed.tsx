import React from 'react';
import { Link, useSearch } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { XCircle, ShoppingCart, RefreshCw, MessageCircle, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PaymentFailed() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const reason = params.get('reason') ?? 'Payment could not be processed';
  const orderId = params.get('orderId');

  return (
    <div className="container mx-auto px-4 py-24 max-w-xl text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
        <XCircle className="h-20 w-20 mx-auto text-destructive mb-6" />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h1 className="text-3xl font-serif font-bold mb-3">Payment Failed</h1>
        <p className="text-muted-foreground text-lg mb-2">We couldn't process your payment.</p>
        {orderId && <p className="text-sm text-muted-foreground mb-2">Reference: #{orderId}</p>}
        <p className="text-sm text-destructive/80 mb-8">{reason}</p>

        <Card className="mb-8 bg-muted/40">
          <CardContent className="p-6 text-left space-y-3">
            <p className="font-semibold text-sm">Common reasons for payment failure:</p>
            <ul className="text-sm text-muted-foreground space-y-1.5">
              <li className="flex items-start gap-2">
                <span className="text-destructive mt-0.5">•</span>
                Insufficient funds or card limit exceeded
              </li>
              <li className="flex items-start gap-2">
                <span className="text-destructive mt-0.5">•</span>
                Incorrect card details or expired card
              </li>
              <li className="flex items-start gap-2">
                <span className="text-destructive mt-0.5">•</span>
                Mobile money wallet has insufficient balance
              </li>
              <li className="flex items-start gap-2">
                <span className="text-destructive mt-0.5">•</span>
                Network timeout — your order was not charged
              </li>
            </ul>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild>
            <Link href="/checkout">
              <RefreshCw className="h-4 w-4 mr-2" /> Try Again
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/cart">
              <ShoppingCart className="h-4 w-4 mr-2" /> Back to Cart
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/about">
              <MessageCircle className="h-4 w-4 mr-2" /> Contact Support
            </Link>
          </Button>
        </div>

        <p className="text-xs text-muted-foreground mt-8">
          Your cart items are saved. No charge has been made to your account.
        </p>
      </motion.div>
    </div>
  );
}
