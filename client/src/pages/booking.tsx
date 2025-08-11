import { useState, useEffect } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import MobileNav from "@/components/mobile-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  Clock, 
  CreditCard, 
  Wallet,
  Users,
  Gift,
  ArrowLeft,
  MapPin,
  Star
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";

export default function Booking() {
  const { courtId } = useParams();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [bookingDate, setBookingDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("wallet");
  const [couponCode, setCouponCode] = useState("");
  const [splitParticipants, setSplitParticipants] = useState<string[]>([]);
  const [newParticipant, setNewParticipant] = useState("");

  const { data: court, isLoading: courtLoading, error: courtError } = useQuery({
    queryKey: [`/api/courts/${courtId}`],
    enabled: !!courtId,
    retry: false,
  });

  const { data: coupon, mutate: validateCoupon, isPending: couponValidating } = useMutation({
    mutationFn: async (code: string) => {
      const response = await apiRequest('POST', '/api/coupons/validate', { code });
      return response.json();
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Session Expired",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Invalid Coupon",
          description: "The coupon code you entered is not valid.",
          variant: "destructive",
        });
      }
    },
  });

  const createBookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      const response = await apiRequest('POST', '/api/bookings', bookingData);
      return response.json();
    },
    onSuccess: (booking) => {
      toast({
        title: "Booking Confirmed!",
        description: "Your court has been successfully booked.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/my-bookings'] });
      navigate('/my-bookings');
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Session Expired", 
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Booking Failed",
          description: "There was an error creating your booking. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (courtError && isUnauthorizedError(courtError as Error)) {
      toast({
        title: "Session Expired",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [courtError, toast]);

  const calculateTotal = () => {
    if (!court || !startTime || !endTime) return 0;
    
    const start = new Date(`1970-01-01T${startTime}:00`);
    const end = new Date(`1970-01-01T${endTime}:00`);
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    
    let total = hours * parseFloat(court.pricePerHour);
    
    // Apply coupon discount
    if (coupon) {
      if (coupon.discountType === 'percentage') {
        const discount = (total * parseFloat(coupon.discountValue)) / 100;
        total -= Math.min(discount, parseFloat(coupon.maxDiscount || discount));
      } else {
        total -= parseFloat(coupon.discountValue);
      }
    }
    
    // Split among participants
    if (splitParticipants.length > 0) {
      total = total / (splitParticipants.length + 1);
    }
    
    return Math.max(total, 0);
  };

  const handleCouponValidation = () => {
    if (couponCode.trim()) {
      validateCoupon(couponCode.trim());
    }
  };

  const addParticipant = () => {
    if (newParticipant.trim() && !splitParticipants.includes(newParticipant.trim())) {
      setSplitParticipants([...splitParticipants, newParticipant.trim()]);
      setNewParticipant("");
    }
  };

  const removeParticipant = (participant: string) => {
    setSplitParticipants(splitParticipants.filter(p => p !== participant));
  };

  const handleBooking = () => {
    if (!bookingDate || !startTime || !endTime) {
      toast({
        title: "Missing Information",
        description: "Please fill in all booking details.",
        variant: "destructive",
      });
      return;
    }

    const bookingDateTime = new Date(`${bookingDate}T${startTime}:00`);
    const endDateTime = new Date(`${bookingDate}T${endTime}:00`);
    
    const bookingData = {
      courtId,
      bookingDate: bookingDateTime.toISOString(),
      startTime: bookingDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
      totalAmount: calculateTotal().toString(),
      finalAmount: calculateTotal().toString(),
      paymentMethod,
      ...(splitParticipants.length > 0 && {
        splitPayment: {
          participants: splitParticipants.map(email => ({
            userId: email,
            amount: calculateTotal().toString(),
            status: 'pending'
          }))
        }
      })
    };

    createBookingMutation.mutate(bookingData);
  };

  if (courtLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!court) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Court Not Found</h1>
          <p className="text-gray-600 mb-8">The court you're trying to book doesn't exist.</p>
          <Link href="/">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const total = calculateTotal();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <Link href={`/venue/${court.facility?.id}`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Venue
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Book Court</h1>
            <p className="text-gray-600">Complete your booking details</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Court Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  <span>Court Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-4">
                  <div className="w-20 h-20 bg-gray-200 rounded-xl"></div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-gray-900">{court.name}</h3>
                    <p className="text-gray-600">{court.sport?.name}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-500">{court.facility?.name}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">₹{court.pricePerHour}</div>
                    <div className="text-gray-500">/hour</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Date & Time Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-primary" />
                  <span>Select Date & Time</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="startTime">Start Time</Label>
                    <Input
                      id="startTime"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endTime">End Time</Label>
                    <Input
                      id="endTime"
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Split Payment */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-primary" />
                  <span>Split Payment (Optional)</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2">
                  <Input
                    placeholder="Enter participant email/phone"
                    value={newParticipant}
                    onChange={(e) => setNewParticipant(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addParticipant()}
                  />
                  <Button type="button" onClick={addParticipant}>Add</Button>
                </div>
                
                {splitParticipants.length > 0 && (
                  <div className="space-y-2">
                    <Label>Participants:</Label>
                    <div className="flex flex-wrap gap-2">
                      {splitParticipants.map((participant) => (
                        <Badge
                          key={participant}
                          variant="secondary"
                          className="px-3 py-1 cursor-pointer"
                          onClick={() => removeParticipant(participant)}
                        >
                          {participant} ✕
                        </Badge>
                      ))}
                    </div>
                    <p className="text-sm text-gray-600">
                      Each person will pay ₹{total.toFixed(2)}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Coupon Code */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Gift className="w-5 h-5 text-primary" />
                  <span>Coupon Code</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2">
                  <Input
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                  <Button 
                    type="button" 
                    onClick={handleCouponValidation}
                    disabled={couponValidating}
                  >
                    {couponValidating ? 'Validating...' : 'Apply'}
                  </Button>
                </div>
                
                {coupon && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-green-800">{coupon.title}</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {coupon.discountType === 'percentage' 
                          ? `${coupon.discountValue}% OFF`
                          : `₹${coupon.discountValue} OFF`
                        }
                      </Badge>
                    </div>
                    <p className="text-sm text-green-600 mt-1">{coupon.description}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Booking Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Court:</span>
                    <span className="font-medium">{court.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Date:</span>
                    <span className="font-medium">{bookingDate || 'Not selected'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Time:</span>
                    <span className="font-medium">
                      {startTime && endTime ? `${startTime} - ${endTime}` : 'Not selected'}
                    </span>
                  </div>
                  {startTime && endTime && (
                    <div className="flex justify-between text-sm">
                      <span>Duration:</span>
                      <span className="font-medium">
                        {Math.abs(new Date(`1970-01-01T${endTime}:00`).getTime() - new Date(`1970-01-01T${startTime}:00`).getTime()) / (1000 * 60 * 60)} hours
                      </span>
                    </div>
                  )}
                  {splitParticipants.length > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>Split with:</span>
                      <span className="font-medium">{splitParticipants.length + 1} people</span>
                    </div>
                  )}
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>₹{startTime && endTime ? (
                      Math.abs(new Date(`1970-01-01T${endTime}:00`).getTime() - new Date(`1970-01-01T${startTime}:00`).getTime()) / (1000 * 60 * 60) * parseFloat(court.pricePerHour)
                    ).toFixed(2) : '0.00'}</span>
                  </div>
                  
                  {coupon && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount:</span>
                      <span>-₹{(
                        (Math.abs(new Date(`1970-01-01T${endTime}:00`).getTime() - new Date(`1970-01-01T${startTime}:00`).getTime()) / (1000 * 60 * 60) * parseFloat(court.pricePerHour)) - total
                      ).toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>
                  
                  {splitParticipants.length > 0 && (
                    <p className="text-sm text-gray-600 text-center">
                      Your share: ₹{total.toFixed(2)}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  <span>Payment Method</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="wallet">
                      <div className="flex items-center space-x-2">
                        <Wallet className="w-4 h-4" />
                        <span>QuickWallet (₹{user?.walletBalance || 0})</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="upi">UPI Payment</SelectItem>
                    <SelectItem value="card">Credit/Debit Card</SelectItem>
                  </SelectContent>
                </Select>

                <Button 
                  className="w-full"
                  onClick={handleBooking}
                  disabled={!bookingDate || !startTime || !endTime || createBookingMutation.isPending}
                >
                  {createBookingMutation.isPending ? 'Processing...' : `Pay ₹${total.toFixed(2)} & Book`}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <MobileNav />
    </div>
  );
}
