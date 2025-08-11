import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star } from "lucide-react";

interface VenueCardProps {
  facility: {
    id: string;
    name: string;
    address: string;
    rating: string;
    reviewCount: number;
    images?: string[];
    courts?: Array<{
      id: string;
      sport?: { name: string };
      pricePerHour: string;
    }>;
  };
}

export default function VenueCard({ facility }: VenueCardProps) {
  // Mock image if none provided
  const image = facility.images?.[0] || 'https://images.unsplash.com/photo-1546519638-68e109498ffc?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250';
  
  // Get unique sports and lowest price
  const sports = [...new Set(facility.courts?.map(court => court.sport?.name).filter(Boolean) || [])];
  const minPrice = facility.courts?.length 
    ? Math.min(...facility.courts.map(court => parseFloat(court.pricePerHour)))
    : 0;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
      <Link href={`/venue/${facility.id}`}>
        <div className="relative">
          <img
            src={image}
            alt={facility.name}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 right-3">
            <div className="flex items-center space-x-1 bg-white bg-opacity-90 backdrop-blur-sm rounded-full px-2 py-1">
              <Star className="w-3 h-3 text-yellow-400 fill-current" />
              <span className="text-xs font-semibold">{parseFloat(facility.rating).toFixed(1)}</span>
            </div>
          </div>
        </div>
      </Link>
      
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-bold text-lg text-gray-900 line-clamp-1">{facility.name}</h3>
        </div>
        
        <div className="flex items-center text-gray-600 text-sm mb-4">
          <MapPin className="w-4 h-4 mr-1" />
          <span className="line-clamp-1">{facility.address}</span>
        </div>
        
        {sports.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {sports.slice(0, 3).map((sport) => (
              <Badge key={sport} variant="secondary" className="text-xs">
                {sport}
              </Badge>
            ))}
            {sports.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{sports.length - 3} more
              </Badge>
            )}
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-gray-900">₹{minPrice}</span>
            <span className="text-gray-500 text-sm">/hour</span>
          </div>
          
          <Link href={`/venue/${facility.id}`}>
            <Button 
              size="sm"
              className="bg-primary hover:bg-primary/90 text-white font-semibold"
            >
              Book Now
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
