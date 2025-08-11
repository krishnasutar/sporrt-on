import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface BookingTrendsProps {
  data?: Array<{
    day: string;
    bookings: number;
  }>;
}

export default function BookingTrends({ data }: BookingTrendsProps) {
  // Mock data if none provided
  const chartData = data || [
    { day: 'Mon', bookings: 12 },
    { day: 'Tue', bookings: 19 },
    { day: 'Wed', bookings: 8 },
    { day: 'Thu', bookings: 22 },
    { day: 'Fri', bookings: 16 },
    { day: 'Sat', bookings: 28 },
    { day: 'Sun', bookings: 24 },
  ];

  const maxBookings = Math.max(...chartData.map(d => d.bookings));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold text-gray-900">Booking Trends</CardTitle>
          <Select defaultValue="7days">
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="3months">Last 3 months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64 flex items-end justify-between space-x-2">
          {chartData.map((item, index) => (
            <div key={index} className="flex flex-col items-center space-y-2 flex-1">
              <div 
                className="w-full bg-primary rounded-t-md transition-all duration-300 hover:bg-primary/80 relative group"
                style={{ 
                  height: `${(item.bookings / maxBookings) * 200}px`,
                  minHeight: '8px'
                }}
              >
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.bookings}
                </div>
              </div>
              <span className="text-xs text-gray-600 font-medium">{item.day}</span>
            </div>
          ))}
        </div>
        
        <div className="mt-6 flex items-center justify-between text-sm text-gray-600">
          <span>Total Bookings: {chartData.reduce((sum, item) => sum + item.bookings, 0)}</span>
          <span>Peak Day: {chartData.find(item => item.bookings === maxBookings)?.day}</span>
        </div>
      </CardContent>
    </Card>
  );
}
