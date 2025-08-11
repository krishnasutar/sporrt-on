import { Card, CardContent } from "@/components/ui/card";

interface Sport {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface SportsGridProps {
  sports: Sport[];
}

const sportIcons: { [key: string]: string } = {
  'Basketball': '🏀',
  'Football': '⚽',
  'Soccer': '⚽',
  'Badminton': '🏸',
  'Cricket': '🏏',
  'Tennis': '🎾',
  'Swimming': '🏊',
  'Volleyball': '🏐',
  'Squash': '🎾',
  'Table Tennis': '🏓',
};

const sportColors: { [key: string]: string } = {
  'Basketball': 'bg-orange-100 text-orange-500',
  'Football': 'bg-green-100 text-green-500',
  'Soccer': 'bg-green-100 text-green-500',
  'Badminton': 'bg-blue-100 text-blue-500',
  'Cricket': 'bg-red-100 text-red-500',
  'Tennis': 'bg-purple-100 text-purple-500',
  'Swimming': 'bg-cyan-100 text-cyan-500',
  'Volleyball': 'bg-yellow-100 text-yellow-500',
  'Squash': 'bg-indigo-100 text-indigo-500',
  'Table Tennis': 'bg-pink-100 text-pink-500',
};

export default function SportsGrid({ sports }: SportsGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {sports.map((sport) => (
        <Card 
          key={sport.id} 
          className="hover:shadow-lg transition-shadow cursor-pointer group"
        >
          <CardContent className="p-6 text-center">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform ${
              sportColors[sport.name] || 'bg-gray-100 text-gray-500'
            }`}>
              <span className="text-2xl">
                {sportIcons[sport.name] || sport.icon || '🏟️'}
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 text-sm">{sport.name}</h3>
            <p className="text-xs text-gray-500 mt-1">Available courts</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
