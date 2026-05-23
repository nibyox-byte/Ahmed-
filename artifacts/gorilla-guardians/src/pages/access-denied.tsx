import React from 'react';
import { Link } from 'wouter';
import { ShieldX, ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';

export default function AccessDenied() {
  const { isLoggedIn, role } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <div className="h-20 w-20 rounded-full bg-destructive/10 flex items-center justify-center">
            <ShieldX className="h-10 w-10 text-destructive" />
          </div>
        </div>
        <h1 className="text-3xl font-serif font-bold text-foreground mb-3">Access Denied</h1>
        <p className="text-muted-foreground mb-2">
          You don't have permission to view this page.
        </p>
        {isLoggedIn && role && (
          <p className="text-sm text-muted-foreground mb-8">
            Your current role <span className="font-medium text-foreground capitalize">{role.replace('_', ' ')}</span> does not have access to this area.
          </p>
        )}
        <div className="flex gap-3 justify-center mt-8">
          <Button variant="outline" asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Go Home
            </Link>
          </Button>
          {isLoggedIn && (
            <Button asChild>
              <Link href="/admin">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
