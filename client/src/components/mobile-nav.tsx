import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  Search, 
  Calendar, 
  Wallet,
  User
} from "lucide-react";

export default function MobileNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Home", icon: Home, current: location === "/" },
    { href: "/explore", label: "Explore", icon: Search, current: location === "/explore" },
    { href: "/my-bookings", label: "Bookings", icon: Calendar, current: location === "/my-bookings" },
    { href: "/wallet", label: "Wallet", icon: Wallet, current: location === "/wallet" },
    { href: "/profile", label: "Profile", icon: User, current: location === "/profile" },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 z-50">
      <div className="flex justify-around items-center">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                size="sm"
                className={`flex flex-col items-center space-y-1 py-2 px-3 ${
                  item.current 
                    ? 'text-primary' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <IconComponent className="h-5 w-5" />
                <span className="text-xs font-medium">{item.label}</span>
              </Button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
