import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Calendar, Search, Star, Users, Clock, Shield } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-purple-700">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-16 sm:py-24">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-8">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
                <div className="w-6 h-6 bg-primary rounded-lg flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-sm transform rotate-45"></div>
                </div>
              </div>
              <h1 className="text-4xl font-bold text-white">QuickCourt</h1>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 animate-fade-in">
              Find & Book Sports Courts
              <span className="block text-purple-200">Instantly</span>
            </h2>
            
            <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto animate-slide-up">
              Connect with your community, book your favorite courts, and play together. 
              The easiest way to book sports facilities near you.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-bounce-in">
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-gray-100 px-8 py-4 text-lg font-semibold"
                onClick={() => window.location.href = "/api/login"}
              >
                Get Started Today
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                className="border-2 border-white text-white hover:bg-white hover:text-primary px-8 py-4 text-lg font-semibold"
                onClick={() => window.location.href = "/api/login"}
              >
                Sign In
              </Button>
            </div>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 text-center">
            <div className="animate-bounce-in">
              <div className="text-3xl font-bold text-white">150+</div>
              <p className="text-purple-200">Sports Venues</p>
            </div>
            <div className="animate-bounce-in">
              <div className="text-3xl font-bold text-white">5k+</div>
              <p className="text-purple-200">Active Players</p>
            </div>
            <div className="animate-bounce-in">
              <div className="text-3xl font-bold text-white">24/7</div>
              <p className="text-purple-200">Booking Support</p>
            </div>
            <div className="animate-bounce-in">
              <div className="text-3xl font-bold text-white">₹99</div>
              <p className="text-purple-200">Starting Price</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Features Section */}
      <div className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose QuickCourt?
            </h3>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We make it simple to find, book, and play at the best sports facilities in your area
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="w-8 h-8 text-primary" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-4">Easy Discovery</h4>
                <p className="text-gray-600">
                  Find sports facilities near you with our smart search and filtering system
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Calendar className="w-8 h-8 text-secondary" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-4">Instant Booking</h4>
                <p className="text-gray-600">
                  Book courts in seconds with real-time availability and instant confirmation
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Users className="w-8 h-8 text-accent" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-4">Split Payments</h4>
                <p className="text-gray-600">
                  Easily split booking costs with friends using UPI or digital wallet
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Star className="w-8 h-8 text-purple-600" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-4">Reward Points</h4>
                <p className="text-gray-600">
                  Earn points on every booking and redeem them for future discounts
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Clock className="w-8 h-8 text-green-600" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-4">Flexible Hours</h4>
                <p className="text-gray-600">
                  Book courts at your convenience with 24/7 online booking system
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Shield className="w-8 h-8 text-blue-600" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-4">Secure Payments</h4>
                <p className="text-gray-600">
                  Your payments are safe with our secure payment gateway and wallet system
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      {/* CTA Section */}
      <div className="bg-gradient-to-r from-secondary to-green-600 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold text-white mb-4">
            Ready to Start Playing?
          </h3>
          <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto">
            Join thousands of players who trust QuickCourt for their sports booking needs
          </p>
          
          <Button
            size="lg"
            className="bg-white text-secondary hover:bg-gray-100 px-12 py-4 text-xl font-semibold"
            onClick={() => window.location.href = "/api/login"}
          >
            Join QuickCourt Now
          </Button>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded-sm transform rotate-45"></div>
            </div>
            <span className="text-2xl font-bold">QuickCourt</span>
          </div>
          <p className="text-gray-400 mb-4">
            Your trusted partner for sports facility booking
          </p>
          <p className="text-sm text-gray-500">
            © 2024 QuickCourt. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
