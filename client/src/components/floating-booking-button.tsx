import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function FloatingBookingButton() {
  return (
    <Link href="/">
      <Button 
        size="lg"
        className="fixed bottom-20 md:bottom-8 right-6 w-14 h-14 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 bg-primary hover:bg-primary/90 z-50"
      >
        <Plus className="w-6 h-6" />
      </Button>
    </Link>
  );
}
