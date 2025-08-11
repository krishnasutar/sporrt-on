import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin } from "lucide-react";

interface BookingCardProps {
  booking: {
    id: string;
    bookingDate: string;
    startTime: string;
    endTime: string;
    finalAmount: string;
    bookingStatus: string;
    court?: {
      id: string;
      name: string;
      facility?: {
        id: string;
        name: string;
        address: string;
      };
      sport?: {
        name: string;
      };
    };
  };
  onCancel?: () => void;
  showCancelButton?: boolean;
  showRateButton?: boolean;
  showBookAgainButton?: boolean;
}

export default function BookingCard({ 
  booking, 
  onCancel, 
  showCancelButton, 
  showRateButton, 
  showBookAgainButton 
}: BookingCardProps) {
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className="border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex space-x-4">
            <div className="w-16 h-16 bg-gray-200 rounded-xl flex items-center justify-center">
              <div className="text-primary text-2xl">🏟️</div>
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg text-gray-900">
                {booking.court?.name || 'Court Booking'}
              </h3>
              <div className="flex items-center text-gray-600 text-sm mb-1">
                <MapPin className="w-4 h-4 mr-1" />
                <span>{booking.court?.facility?.name || 'Sports Facility'}</span>
              </div>
              <div className="flex items-center text-gray-500 text-sm space-x-4">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  <span>{formatDate(booking.bookingDate)}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  <span>
                    {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                  </span>
                </div>
              </div>
              {booking.court?.sport?.name && (
                <Badge variant="secondary" className="mt-2">
                  {booking.court.sport.name}
                </Badge>
              )}
            </div>
          </div>
          <Badge 
            variant="secondary" 
            className={getStatusBadgeVariant(booking.bookingStatus)}
          >
            {booking.bookingStatus.charAt(0).toUpperCase() + booking.bookingStatus.slice(1)}
          </Badge>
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
            <Link href={`/venue/${booking.court?.facility?.id}`}>
              <Button variant="outline" size="sm" className="text-primary border-primary">
                View Details
              </Button>
            </Link>
            
            {showCancelButton && (
              <Button 
                variant="destructive" 
                size="sm"
                onClick={onCancel}
              >
                Cancel
              </Button>
            )}
            
            {showRateButton && (
              <Button 
                variant="outline" 
                size="sm"
                className="text-secondary border-secondary"
              >
                Rate & Review
              </Button>
            )}
            
            {showBookAgainButton && (
              <Link href={`/booking/${booking.court?.id}`}>
                <Button 
                  size="sm"
                  className="bg-secondary hover:bg-secondary/90 text-white"
                >
                  Book Again
                </Button>
              </Link>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
