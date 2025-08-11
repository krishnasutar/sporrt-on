import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Navigation from "@/components/navigation";
import MobileNav from "@/components/mobile-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  MapPin, 
  Star, 
  Clock, 
  Wifi, 
  Car, 
  Coffee, 
  Users,
  Phone,
  Globe,
  Calendar
} from "lucide-react";

export default function VenueDetails() {
  const { id } = useParams();
  const [selectedImages, setSelectedImages] = useState(0);

  const { data: facility, isLoading } = useQuery({
    queryKey: [`/api/facilities/${id}`],
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!facility) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Venue Not Found</h1>
          <p className="text-gray-600 mb-8">The venue you're looking for doesn't exist.</p>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const amenityIcons: { [key: string]: any } = {
    'Wi-Fi': Wifi,
    'Parking': Car,
    'Cafeteria': Coffee,
    'Changing Room': Users,
  };

  // Mock images for demo
  const images = facility.images?.length > 0 ? facility.images : [
    'https://images.unsplash.com/photo-1546519638-68e109498ffc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600',
    'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600',
    'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600'
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Image Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-8">
          <div className="lg:col-span-3">
            <img
              src={images[selectedImages] || images[0]}
              alt={facility.name}
              className="w-full h-96 lg:h-[500px] object-cover rounded-2xl"
            />
          </div>
          
          <div className="grid grid-cols-3 lg:grid-cols-1 gap-4">
            {images.slice(0, 3).map((image: string, index: number) => (
              <img
                key={index}
                src={image}
                alt={`${facility.name} ${index + 1}`}
                className={`w-full h-28 lg:h-32 object-cover rounded-xl cursor-pointer transition-all ${
                  selectedImages === index ? 'ring-2 ring-primary' : 'hover:opacity-80'
                }`}
                onClick={() => setSelectedImages(index)}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{facility.name}</h1>
                  <div className="flex items-center space-x-2 text-gray-600 mb-2">
                    <MapPin className="w-4 h-4" />
                    <span>{facility.address}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center">
                      <Star className="w-5 h-5 text-yellow-400 fill-current" />
                      <span className="font-semibold ml-1">{facility.rating}</span>
                    </div>
                    <span className="text-gray-500">({facility.reviewCount} reviews)</span>
                  </div>
                </div>
              </div>

              {/* Sports Available */}
              <div className="flex flex-wrap gap-2 mb-4">
                {facility.courts?.map((court: any) => (
                  <Badge key={court.id} variant="secondary" className="px-3 py-1">
                    {court.sport?.name || 'Sport'}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Description */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-3">About This Venue</h3>
                <p className="text-gray-600 leading-relaxed">
                  {facility.description || 'A premium sports facility offering world-class courts and amenities for all your sporting needs.'}
                </p>
              </CardContent>
            </Card>

            {/* Amenities */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Amenities</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {(facility.amenities || ['Wi-Fi', 'Parking', 'Cafeteria', 'Changing Room']).map((amenity: string) => {
                    const IconComponent = amenityIcons[amenity] || Users;
                    return (
                      <div key={amenity} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        <IconComponent className="w-5 h-5 text-primary" />
                        <span className="text-gray-700">{amenity}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Operating Hours */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Operating Hours</h3>
                <div className="space-y-2">
                  {Object.entries(facility.operatingHours || {
                    'Monday': { open: '06:00', close: '22:00' },
                    'Tuesday': { open: '06:00', close: '22:00' },
                    'Wednesday': { open: '06:00', close: '22:00' },
                    'Thursday': { open: '06:00', close: '22:00' },
                    'Friday': { open: '06:00', close: '22:00' },
                    'Saturday': { open: '06:00', close: '23:00' },
                    'Sunday': { open: '06:00', close: '23:00' }
                  }).map(([day, hours]: [string, any]) => (
                    <div key={day} className="flex justify-between items-center">
                      <span className="font-medium text-gray-900">{day}</span>
                      <span className="text-gray-600">
                        {hours.closed ? 'Closed' : `${hours.open} - ${hours.close}`}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Reviews</h3>
                <div className="space-y-4">
                  {facility.reviews?.slice(0, 3).map((review: any) => (
                    <div key={review.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                            <span className="text-white text-xs font-semibold">
                              {review.user?.firstName?.[0] || 'U'}
                            </span>
                          </div>
                          <span className="font-medium text-gray-900">
                            {review.user?.firstName || 'Anonymous'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-600">{review.comment}</p>
                    </div>
                  )) || (
                    <p className="text-gray-500 text-center py-4">No reviews yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Courts Available */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Available Courts</h3>
                <div className="space-y-4">
                  {facility.courts?.map((court: any) => (
                    <div key={court.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium text-gray-900">{court.name}</h4>
                          <p className="text-sm text-gray-600">{court.sport?.name}</p>
                        </div>
                        <Badge 
                          variant={court.status === 'active' ? 'default' : 'secondary'}
                          className={
                            court.status === 'active' 
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }
                        >
                          {court.status}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-2xl font-bold text-gray-900">₹{court.pricePerHour}</span>
                          <span className="text-gray-500">/hour</span>
                        </div>
                        
                        {court.status === 'active' ? (
                          <Link href={`/booking/${court.id}`}>
                            <Button size="sm" className="bg-primary hover:bg-purple-700">
                              <Calendar className="w-4 h-4 mr-2" />
                              Book Now
                            </Button>
                          </Link>
                        ) : (
                          <Button size="sm" variant="secondary" disabled>
                            Unavailable
                          </Button>
                        )}
                      </div>
                    </div>
                  )) || (
                    <p className="text-gray-500 text-center py-4">No courts available</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Contact Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-primary" />
                    <span className="text-gray-700">+91 98765 43210</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Globe className="w-5 h-5 text-primary" />
                    <span className="text-gray-700">www.example.com</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-primary" />
                    <span className="text-gray-700">{facility.address}</span>
                  </div>
                </div>
                
                <Separator className="my-4" />
                
                <Button className="w-full" variant="outline">
                  Get Directions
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
