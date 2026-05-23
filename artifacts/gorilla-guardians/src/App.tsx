import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { PublicLayout } from "@/components/layout/public-layout";
import { AdminLayout } from "@/components/layout/admin-layout";
import { ProtectedRoute } from "@/components/protected-route";
import { AdminRoute } from "@/components/admin-route";
import { CartProvider } from "@/contexts/cart-context";

// Public Pages
import Home from "@/pages/home";
import Experiences from "@/pages/experiences";
import ExperienceDetail from "@/pages/experiences/[id]";
import Products from "@/pages/products";
import ProductDetail from "@/pages/products/[id]";
import Artisans from "@/pages/artisans";
import ArtisanDetail from "@/pages/artisans/[id]";
import Events from "@/pages/events";
import EventDetail from "@/pages/events/[id]";
import About from "@/pages/about";

// Auth Pages
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";

// Customer Pages
import Cart from "@/pages/cart";
import Checkout from "@/pages/checkout";
import Orders from "@/pages/orders";
import OrderDetail from "@/pages/orders/[id]";
import Bookings from "@/pages/bookings";
import BookingDetail from "@/pages/bookings/[id]";
import Wishlist from "@/pages/wishlist";
import Profile from "@/pages/profile";
import Notifications from "@/pages/notifications";
import PaymentSuccess from "@/pages/payment-success";
import PaymentFailed from "@/pages/payment-failed";
import BookingSuccess from "@/pages/booking-success";

// Admin Pages
import AdminDashboard from "@/pages/admin/dashboard";
import AdminProducts from "@/pages/admin/products";
import AdminExperiences from "@/pages/admin/experiences";
import AdminBookings from "@/pages/admin/bookings";
import AdminOrders from "@/pages/admin/orders";
import AdminDeliveries from "@/pages/admin/deliveries";
import AdminArtisans from "@/pages/admin/artisans";
import AdminEvents from "@/pages/admin/events";
import AdminUsers from "@/pages/admin/users";
import AdminReviews from "@/pages/admin/reviews";
import AdminAnalytics from "@/pages/admin/analytics";
import AdminMessages from "@/pages/admin/messages";
import AdminSettings from "@/pages/admin/settings";
import AdminFeedback from "@/pages/admin/feedback";
import AdminNotifications from "@/pages/admin/notifications";
import AdminStories from "@/pages/admin/stories";

// Misc Pages
import AccessDenied from "@/pages/access-denied";
import Tracking from "@/pages/tracking";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 1000 * 60 * 2 },
  },
});

function Router() {
  return (
    <Switch>
      {/* Admin Routes */}
      <Route path="/admin*">
        <AdminRoute>
          <AdminLayout>
            <Switch>
              <Route path="/admin" component={AdminDashboard} />
              <Route path="/admin/products" component={AdminProducts} />
              <Route path="/admin/experiences" component={AdminExperiences} />
              <Route path="/admin/bookings" component={AdminBookings} />
              <Route path="/admin/orders" component={AdminOrders} />
              <Route path="/admin/deliveries" component={AdminDeliveries} />
              <Route path="/admin/artisans" component={AdminArtisans} />
              <Route path="/admin/events" component={AdminEvents} />
              <Route path="/admin/analytics" component={AdminAnalytics} />
              <Route path="/admin/users" component={AdminUsers} />
              <Route path="/admin/reviews" component={AdminReviews} />
              <Route path="/admin/messages" component={AdminMessages} />
              <Route path="/admin/settings" component={AdminSettings} />
              <Route path="/admin/feedback" component={AdminFeedback} />
              <Route path="/admin/notifications" component={AdminNotifications} />
              <Route path="/admin/stories" component={AdminStories} />
              <Route component={NotFound} />
            </Switch>
          </AdminLayout>
        </AdminRoute>
      </Route>

      {/* Public / Customer Routes */}
      <Route>
        <PublicLayout>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/experiences" component={Experiences} />
            <Route path="/experiences/:id" component={ExperienceDetail} />
            <Route path="/products" component={Products} />
            <Route path="/products/:id" component={ProductDetail} />
            <Route path="/artisans" component={Artisans} />
            <Route path="/artisans/:id" component={ArtisanDetail} />
            <Route path="/events" component={Events} />
            <Route path="/events/:id" component={EventDetail} />
            <Route path="/about" component={About} />

            {/* Auth & Misc */}
            <Route path="/login" component={Login} />
            <Route path="/register" component={Register} />
            <Route path="/access-denied" component={AccessDenied} />
            <Route path="/tracking" component={Tracking} />

            {/* Customer (protected) */}
            <Route path="/cart">
              <ProtectedRoute><Cart /></ProtectedRoute>
            </Route>
            <Route path="/checkout">
              <ProtectedRoute><Checkout /></ProtectedRoute>
            </Route>
            <Route path="/orders">
              <ProtectedRoute><Orders /></ProtectedRoute>
            </Route>
            <Route path="/orders/:id">
              <ProtectedRoute><OrderDetail /></ProtectedRoute>
            </Route>
            <Route path="/bookings">
              <ProtectedRoute><Bookings /></ProtectedRoute>
            </Route>
            <Route path="/bookings/:id">
              <ProtectedRoute><BookingDetail /></ProtectedRoute>
            </Route>
            <Route path="/wishlist">
              <ProtectedRoute><Wishlist /></ProtectedRoute>
            </Route>
            <Route path="/profile">
              <ProtectedRoute><Profile /></ProtectedRoute>
            </Route>
            <Route path="/notifications">
              <ProtectedRoute><Notifications /></ProtectedRoute>
            </Route>
            <Route path="/payment-success">
              <ProtectedRoute><PaymentSuccess /></ProtectedRoute>
            </Route>
            <Route path="/payment-failed" component={PaymentFailed} />
            <Route path="/booking-success">
              <ProtectedRoute><BookingSuccess /></ProtectedRoute>
            </Route>

            <Route component={NotFound} />
          </Switch>
        </PublicLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CartProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </CartProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
