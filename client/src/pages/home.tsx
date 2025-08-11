import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import Navigation from "@/components/navigation";
import MobileNav from "@/components/mobile-nav";
import SportsGrid from "@/components/sports-grid";
import VenueCard from "@/components/venue-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, MapPin, Calendar, Wallet, Gift, Star } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Home() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [searchLocation, setSearchLocation] = useState("");
  const [searchDate, setSearchDate] = useState("");

  const { data: facilities, isLoading: facilitiesLoading, error: facilitiesError } = useQuery({
    queryKey: ["/api/facilities"],
    retry: false,
  });

  const { data: sports, isLoading: sportsLoading } = useQuery({
    queryKey: ["/api/sports"],
    retry: false,
  });

  const { data: bookings, isLoading: bookingsLoading, error: bookingsError } = useQuery({
    queryKey: ["/api/my-bookings"],
    retry: false,
  });

  // Handle unauthorized errors at page level
  useEffect(() => {
    if (facilitiesError && isUnauthorizedError(facilitiesError as Error)) {
      toast({
        title: "Session Expired",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [facilitiesError, toast]);

  useEffect(() => {
    if (bookingsError && isUnauthorizedError(bookingsError as Error)) {
      toast({
        title: "Session Expired", 
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [bookingsError, toast]);

  if (authLoading || facilitiesLoading || sportsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const recentBookings = bookings?.slice(0, 2) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-purple-700 text-white py-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 animate-fade-in">
            Find & Book Sports Courts Instantly
          </h1>
          <p className="text-xl mb-8 text-purple-100">
            Connect with your community, book your favorite courts, and play together
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl p-6 animate-slide-up">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                <Input 
                  placeholder="Location"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="pl-10 border-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent text-gray-900"
                />
              </div>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                <Input 
                  type="date"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="pl-10 border-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent text-gray-900"
                />
              </div>
              <Button className="bg-primary text-white hover:bg-purple-700 font-semibold shadow-lg">
                <Search className="w-4 h-4 mr-2" />
                Search
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-8 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="animate-bounce-in">
              <div className="text-3xl font-bold text-primary">{facilities?.length || 0}</div>
              <p className="text-gray-600">Sports Venues</p>
            </div>
            <div className="animate-bounce-in">
              <div className="text-3xl font-bold text-secondary">5k+</div>
              <p className="text-gray-600">Active Players</p>
            </div>
            <div className="animate-bounce-in">
              <div className="text-3xl font-bold text-accent">24/7</div>
              <p className="text-gray-600">Booking Support</p>
            </div>
            <div className="animate-bounce-in">
              <div className="text-3xl font-bold text-purple-600">₹99</div>
              <p className="text-gray-600">Starting Price</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Sports */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Popular Sports</h2>
            <Link href="/sports">
              <Button variant="ghost" className="text-primary font-semibold hover:underline">
                View All
              </Button>
            </Link>
          </div>
          
          {sports && <SportsGrid sports={sports.slice(0, 6)} />}
        </div>
      </section>

      {/* Featured Venues */}
      <section className="py-12 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Featured Venues</h2>
            <Link href="/venues">
              <Button variant="ghost" className="text-primary font-semibold hover:underline">
                View All
              </Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {facilities?.slice(0, 6).map((facility: any) => (
              <VenueCard key={facility.id} facility={facility} />
            ))}
          </div>
        </div>
      </section>

      {/* My Recent Bookings */}
      {recentBookings.length > 0 && (
        <section className="py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">My Recent Bookings</h2>
              <Link href="/my-bookings">
                <Button variant="ghost" className="text-primary font-semibold hover:underline">
                  View All
                </Button>
              </Link>
            </div>
            
            <div className="space-y-4">
              {recentBookings.map((booking: any) => (
                <Card key={booking.id} className="border border-gray-100 shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex space-x-4">
                        <div className="w-16 h-16 bg-gray-200 rounded-xl"></div>
                        <div>
                          <h3 className="font-bold text-lg text-gray-900">Court Booking</h3>
                          <p className="text-gray-600">Court Details</p>
                          <p className="text-sm text-gray-500">
                            {new Date(booking.bookingDate).toLocaleDateString()} • 
                            {new Date(booking.startTime).toLocaleTimeString()} - 
                            {new Date(booking.endTime).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                        booking.bookingStatus === 'confirmed' 
                          ? 'bg-green-100 text-green-800'
                          : booking.bookingStatus === 'completed'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {booking.bookingStatus.charAt(0).toUpperCase() + booking.bookingStatus.slice(1)}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-6">
                        <div>
                          <p className="text-sm text-gray-500">Amount Paid</p>
                          <p className="font-bold text-gray-900">₹{booking.finalAmount}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Booking ID</p>
                          <p className="font-mono text-sm text-gray-900">#{booking.id.slice(0, 8)}</p>
                        </div>
                      </div>
                      
                      <div className="flex space-x-3">
                        <Button variant="outline" size="sm" className="text-primary border-primary">
                          View Details
                        </Button>
                        {booking.bookingStatus === 'confirmed' && (
                          <Button variant="destructive" size="sm">
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Wallet & Rewards Section */}
      <section className="py-12 px-4 bg-gradient-to-r from-purple-600 to-primary text-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="bg-white bg-opacity-10 backdrop-blur-lg border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold">QuickWallet</h3>
                  <Wallet className="w-8 h-8" />
                </div>
                <div className="mb-4">
                  <p className="text-sm opacity-80">Current Balance</p>
                  <p className="text-3xl font-bold">₹{user?.walletBalance || '0'}</p>
                </div>
                <Link href="/wallet">
                  <Button className="w-full bg-white text-primary hover:bg-gray-100 font-semibold">
                    Add Money
                  </Button>
                </Link>
              </CardContent>
            </Card>
            
            <Card className="bg-white bg-opacity-10 backdrop-blur-lg border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold">Reward Points</h3>
                  <Gift className="w-8 h-8" />
                </div>
                <div className="mb-4">
                  <p className="text-sm opacity-80">Available Points</p>
                  <p className="text-3xl font-bold">{user?.rewardPoints || 0}</p>
                  <p className="text-sm opacity-80">≈ ₹{Math.floor((user?.rewardPoints || 0) / 10)} value</p>
                </div>
                <Button className="w-full bg-accent text-white hover:bg-yellow-500 font-semibold">
                  Redeem Now
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <MobileNav />
    </div>
  );
}
