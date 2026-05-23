import React, { useState } from 'react';
import { useGetExperience, getGetExperienceQueryKey, useCreateBooking, useListReviews, getListReviewsQueryKey, useCreateReview } from '@workspace/api-client-react';
import { useParams, Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { MapPin, Clock, Users, Star, Check, CalendarIcon, ChevronLeft, ChevronRight, Minus, Plus, Phone, CreditCard, Banknote, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { useQueryClient } from '@tanstack/react-query';
import { format, addDays, isBefore, startOfToday } from 'date-fns';

const PAYMENT_METHODS = [
  { id: 'mobile_money', label: 'Mobile Money (MTN/Airtel)', icon: Phone },
  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
  { id: 'cash_on_site', label: 'Cash on Site', icon: Banknote },
];

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(i => (
        <button
          key={i}
          type="button"
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(i)}
          className="focus:outline-none"
        >
          <Star className={`h-6 w-6 transition-colors ${i <= (hover || value) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
        </button>
      ))}
    </div>
  );
}

function ReviewSection({ experienceId }: { experienceId: number }) {
  const { isLoggedIn } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reviewParams = { experienceId: String(experienceId) };
  const { data: reviews, isLoading } = useListReviews(reviewParams, {
    query: { queryKey: getListReviewsQueryKey(reviewParams) }
  });
  const { mutate: createReview } = useCreateReview();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    createReview({ data: { experienceId, rating, comment } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReviewsQueryKey({ experienceId: String(experienceId) }) });
        toast({ title: 'Review submitted!' });
        setComment('');
        setRating(5);
        setSubmitting(false);
      },
      onError: () => {
        toast({ title: 'Failed to submit review', variant: 'destructive' });
        setSubmitting(false);
      },
    });
  };

  return (
    <div className="mt-12">
      <Separator className="mb-8" />
      <h2 className="text-2xl font-serif font-bold mb-6">
        Reviews {reviews && reviews.length > 0 ? `(${reviews.length})` : ''}
      </h2>

      {isLoggedIn && (
        <form onSubmit={handleSubmit} className="bg-muted/40 rounded-xl p-5 mb-8">
          <h3 className="font-semibold mb-4">Write a Review</h3>
          <div className="mb-3">
            <Label className="mb-2 block">Your Rating</Label>
            <StarPicker value={rating} onChange={setRating} />
          </div>
          <div className="mb-4">
            <Label className="mb-2 block">Your Review</Label>
            <Textarea
              placeholder="Share your experience..."
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={3}
              required
            />
          </div>
          <Button type="submit" size="sm" disabled={submitting || !comment.trim()}>
            <Send className="h-3.5 w-3.5 mr-2" />
            {submitting ? 'Submitting...' : 'Submit Review'}
          </Button>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1,2].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : !reviews || reviews.length === 0 ? (
        <p className="text-muted-foreground text-sm py-4">No reviews yet. Be the first to share your experience!</p>
      ) : (
        <div className="space-y-5">
          {(reviews as any[]).map((r: any) => (
            <div key={r.id} className="flex gap-4">
              <Avatar className="h-9 w-9 shrink-0">
                <AvatarFallback className="text-xs bg-primary/10 text-primary">
                  {r.userName?.split(' ').map((n: string) => n[0]).join('').toUpperCase() ?? 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-medium text-sm">{r.userName ?? 'Guest'}</span>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(i => (
                      <Star key={i} className={`h-3 w-3 ${i <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-muted-foreground">{r.comment}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ExperienceDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { isLoggedIn } = useAuth();

  const { data: exp, isLoading, isError } = useGetExperience(id, {
    query: { enabled: !!id, queryKey: getGetExperienceQueryKey(id) }
  });

  const { mutate: createBooking, isPending: bookingPending } = useCreateBooking();

  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(addDays(new Date(), 3));
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [guests, setGuests] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('mobile_money');
  const [notes, setNotes] = useState('');
  const [activeImage, setActiveImage] = useState(0);

  const handleBookNow = () => {
    if (!isLoggedIn) {
      toast({ title: 'Please log in to make a booking', variant: 'destructive' });
      navigate('/login');
      return;
    }
    setBookingOpen(true);
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate) {
      toast({ title: 'Please select a date', variant: 'destructive' });
      return;
    }
    createBooking({
      data: {
        experienceId: id,
        date: selectedDate.toISOString(),
        guests,
        notes: notes || null,
        paymentMethod,
      }
    }, {
      onSuccess: (booking: any) => {
        setBookingOpen(false);
        navigate(`/booking-success?bookingId=${booking.id}&code=${booking.confirmationCode}`);
      },
      onError: () => toast({ title: 'Booking failed. Please try again.', variant: 'destructive' }),
    });
  };

  if (isLoading) return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <Skeleton className="aspect-[4/3] rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      </div>
    </div>
  );

  if (isError || !exp) return (
    <div className="container mx-auto px-4 py-24 text-center">
      <p className="text-destructive text-lg">Experience not found.</p>
      <Button asChild className="mt-4"><Link href="/experiences">Back to Experiences</Link></Button>
    </div>
  );

  const totalPrice = exp.price * guests;

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <Button variant="ghost" asChild className="mb-6 -ml-2">
        <Link href="/experiences"><ChevronLeft className="h-4 w-4 mr-1" /> All Experiences</Link>
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-muted">
            {exp.images?.[activeImage] ? (
              <img src={exp.images[activeImage]} alt={exp.title} className="object-cover w-full h-full" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/20 flex items-center justify-center text-muted-foreground">
                No Image
              </div>
            )}
          </div>
          {exp.images && exp.images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {exp.images.slice(0, 5).map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`aspect-square rounded-lg overflow-hidden bg-muted border-2 transition-colors ${
                    activeImage === i ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" className="object-cover w-full h-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Detail Panel */}
        <div>
          <Badge variant="outline" className="mb-3 text-primary border-primary/30">{exp.category}</Badge>
          <h1 className="text-3xl lg:text-4xl font-serif font-bold mb-4 leading-tight">{exp.title}</h1>

          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-5">
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-primary" /> {exp.duration}</span>
            {exp.location && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-primary" /> {exp.location}</span>}
            {exp.maxGuests && <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-primary" /> Max {exp.maxGuests} guests</span>}
          </div>

          {exp.rating ? (
            <div className="flex items-center gap-2 mb-6">
              {[1,2,3,4,5].map(i => (
                <Star key={i} className={`h-4 w-4 ${i <= Math.round(exp.rating!) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
              ))}
              <span className="text-sm font-medium">{exp.rating}</span>
              <span className="text-sm text-muted-foreground">({exp.reviewCount ?? 0} reviews)</span>
            </div>
          ) : null}

          {/* Booking Card */}
          <div className="bg-card border rounded-2xl p-6 mb-8 shadow-sm">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-bold text-primary">${exp.price}</span>
              <span className="text-muted-foreground text-sm">/ person</span>
            </div>
            <p className="text-xs text-muted-foreground mb-5">All-inclusive price. Advanced booking recommended.</p>
            <Button size="lg" className="w-full font-semibold" onClick={handleBookNow}>
              Book This Experience
            </Button>
            {!isLoggedIn && (
              <p className="text-xs text-center text-muted-foreground mt-3">
                <Link href="/login" className="text-primary hover:underline">Log in</Link> or{' '}
                <Link href="/register" className="text-primary hover:underline">register</Link> to book
              </p>
            )}
          </div>

          {/* Description */}
          <div className="mb-8">
            <h2 className="font-serif text-xl font-bold mb-3">About this experience</h2>
            <p className="text-muted-foreground leading-relaxed">{exp.description}</p>
          </div>

          {/* What's Included */}
          {exp.included && exp.included.length > 0 && (
            <div className="mb-8">
              <h2 className="font-serif text-xl font-bold mb-4">What's included</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {exp.included.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {exp.guideInfo && (
            <div className="bg-muted/40 rounded-xl p-4">
              <h2 className="font-serif text-lg font-bold mb-2">Your Guide</h2>
              <p className="text-sm text-muted-foreground">{exp.guideInfo}</p>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <ReviewSection experienceId={id} />

      {/* Booking Sheet */}
      <Sheet open={bookingOpen} onOpenChange={setBookingOpen}>
        <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader className="mb-6">
            <SheetTitle className="font-serif text-xl">Book: {exp.title}</SheetTitle>
            <SheetDescription>Choose your date, group size, and payment method.</SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmitBooking} className="space-y-6">
            {/* Date Picker */}
            <div>
              <Label className="mb-2 block font-medium">Select Date *</Label>
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="h-4 w-4 mr-2 text-muted-foreground" />
                    {selectedDate ? format(selectedDate, 'EEEE, MMMM d, yyyy') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={d => { setSelectedDate(d); setCalendarOpen(false); }}
                    disabled={d => isBefore(d, startOfToday())}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Guest Count */}
            <div>
              <Label className="mb-2 block font-medium">Number of Guests *</Label>
              <div className="flex items-center gap-4">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setGuests(g => Math.max(1, g - 1))}
                  className="h-10 w-10"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="text-xl font-bold w-8 text-center">{guests}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setGuests(g => Math.min(exp.maxGuests ?? 20, g + 1))}
                  className="h-10 w-10"
                >
                  <Plus className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground">
                  {exp.maxGuests ? `max ${exp.maxGuests}` : 'people'}
                </span>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <Label className="mb-2 block font-medium">Payment Method *</Label>
              <div className="space-y-2">
                {PAYMENT_METHODS.map(m => {
                  const Icon = m.icon;
                  return (
                    <label
                      key={m.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                        paymentMethod === m.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={m.id}
                        checked={paymentMethod === m.id}
                        onChange={() => setPaymentMethod(m.id)}
                        className="sr-only"
                      />
                      <Icon className="h-4 w-4 text-primary shrink-0" />
                      <span className="text-sm font-medium">{m.label}</span>
                      {paymentMethod === m.id && <Check className="h-4 w-4 text-primary ml-auto" />}
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div>
              <Label className="mb-2 block font-medium">Special Requests (optional)</Label>
              <Textarea
                placeholder="Any dietary requirements, accessibility needs, or special requests..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
              />
            </div>

            {/* Price Summary */}
            <div className="bg-muted/40 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">${exp.price} × {guests} guest{guests !== 1 ? 's' : ''}</span>
                <span className="font-medium">${totalPrice.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span className="text-primary">${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <Button type="submit" className="w-full font-semibold" size="lg" disabled={bookingPending || !selectedDate}>
              {bookingPending ? 'Confirming Booking...' : `Confirm Booking — $${totalPrice.toFixed(2)}`}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              Free cancellation up to 48 hours before your experience.
            </p>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
