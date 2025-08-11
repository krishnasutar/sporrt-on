import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PeakHoursProps {
  data?: Array<{
    timeSlot: string;
    percentage: number;
  }>;
}

export default function PeakHours({ data }: PeakHoursProps) {
  // Mock data if none provided
  const chartData = data || [
    { timeSlot: '6:00 AM - 9:00 AM', percentage: 35 },
    { timeSlot: '9:00 AM - 12:00 PM', percentage: 60 },
    { timeSlot: '12:00 PM - 3:00 PM', percentage: 45 },
    { timeSlot: '3:00 PM - 6:00 PM', percentage: 85 },
    { timeSlot: '6:00 PM - 9:00 PM', percentage: 95 },
    { timeSlot: '9:00 PM - 12:00 AM', percentage: 25 },
  ];

  const getBarColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-red-500';
    if (percentage >= 60) return 'bg-orange-500';
    if (percentage >= 40) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-bold text-gray-900">Peak Hours Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {chartData.map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 font-medium">{item.timeSlot}</span>
                <span className="text-sm font-semibold text-gray-900">{item.percentage}%</span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${getBarColor(item.percentage)}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Peak Time:</span>
              <span className="font-semibold text-gray-900 ml-2">
                {chartData.find(item => item.percentage === Math.max(...chartData.map(d => d.percentage)))?.timeSlot}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Average Utilization:</span>
              <span className="font-semibold text-gray-900 ml-2">
                {Math.round(chartData.reduce((sum, item) => sum + item.percentage, 0) / chartData.length)}%
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
