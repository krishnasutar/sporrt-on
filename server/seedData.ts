import { db } from "./db";
import { sports, facilities, courts, users } from "@shared/schema";
import { eq } from "drizzle-orm";

const sportsData = [
  { name: 'Basketball', icon: '🏀', color: 'orange' },
  { name: 'Football', icon: '⚽', color: 'green' },
  { name: 'Badminton', icon: '🏸', color: 'blue' },
  { name: 'Cricket', icon: '🏏', color: 'red' },
  { name: 'Tennis', icon: '🎾', color: 'purple' },
  { name: 'Swimming', icon: '🏊', color: 'cyan' },
  { name: 'Volleyball', icon: '🏐', color: 'yellow' },
  { name: 'Squash', icon: '🎾', color: 'indigo' },
  { name: 'Table Tennis', icon: '🏓', color: 'pink' },
];

const facilitiesData = [
  {
    name: 'Sports Arena Pro',
    description: 'Premium sports facility with world-class amenities and professional coaching staff. Experience the ultimate in sports excellence with our state-of-the-art equipment and facilities.',
    address: '123 Sports Complex, Koramangala',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560034',
    latitude: '12.9352',
    longitude: '77.6245',
    images: [],
    amenities: ['Wi-Fi', 'Parking', 'Cafeteria', 'Changing Room', 'Locker Room', 'First Aid', 'Equipment Rental'],
    operatingHours: {
      'Monday': { open: '06:00', close: '22:00' },
      'Tuesday': { open: '06:00', close: '22:00' },
      'Wednesday': { open: '06:00', close: '22:00' },
      'Thursday': { open: '06:00', close: '22:00' },
      'Friday': { open: '06:00', close: '22:00' },
      'Saturday': { open: '06:00', close: '23:00' },
      'Sunday': { open: '06:00', close: '23:00' }
    },
    rating: '4.8',
    reviewCount: 156,
    status: 'approved' as const
  },
  {
    name: 'Elite Sports Club',
    description: 'Modern sports club offering various indoor and outdoor sports facilities with professional coaching and training programs.',
    address: '456 Elite Avenue, Indiranagar',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560038',
    latitude: '12.9716',
    longitude: '77.6412',
    images: [],
    amenities: ['Wi-Fi', 'Parking', 'Pro Shop', 'Changing Room', 'Physiotherapy', 'Nutrition Center'],
    operatingHours: {
      'Monday': { open: '06:00', close: '22:00' },
      'Tuesday': { open: '06:00', close: '22:00' },
      'Wednesday': { open: '06:00', close: '22:00' },
      'Thursday': { open: '06:00', close: '22:00' },
      'Friday': { open: '06:00', close: '22:00' },
      'Saturday': { open: '06:00', close: '23:00' },
      'Sunday': { open: '06:00', close: '23:00' }
    },
    rating: '4.6',
    reviewCount: 89,
    status: 'approved' as const
  },
  {
    name: 'AquaFit Center',
    description: 'State-of-the-art swimming facility with Olympic-size pool, aqua aerobics classes, and swimming coaching for all ages.',
    address: '789 Pool Paradise, HSR Layout',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560102',
    latitude: '12.9082',
    longitude: '77.6476',
    images: [],
    amenities: ['Wi-Fi', 'Parking', 'Cafeteria', 'Changing Room', 'Sauna', 'Steam Room', 'Pool Bar'],
    operatingHours: {
      'Monday': { open: '05:30', close: '22:00' },
      'Tuesday': { open: '05:30', close: '22:00' },
      'Wednesday': { open: '05:30', close: '22:00' },
      'Thursday': { open: '05:30', close: '22:00' },
      'Friday': { open: '05:30', close: '22:00' },
      'Saturday': { open: '05:30', close: '23:00' },
      'Sunday': { open: '05:30', close: '23:00' }
    },
    rating: '4.9',
    reviewCount: 203,
    status: 'approved' as const
  },
  {
    name: 'Urban Sports Hub',
    description: 'Comprehensive sports facility catering to all age groups with diverse sports options and flexible booking slots.',
    address: '321 Urban Square, Whitefield',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560066',
    latitude: '12.9698',
    longitude: '77.7500',
    images: [],
    amenities: ['Wi-Fi', 'Parking', 'Cafeteria', 'Changing Room', 'Equipment Storage', 'Viewing Gallery'],
    operatingHours: {
      'Monday': { open: '06:00', close: '22:00' },
      'Tuesday': { open: '06:00', close: '22:00' },
      'Wednesday': { open: '06:00', close: '22:00' },
      'Thursday': { open: '06:00', close: '22:00' },
      'Friday': { open: '06:00', close: '22:00' },
      'Saturday': { open: '06:00', close: '23:00' },
      'Sunday': { open: '06:00', close: '23:00' }
    },
    rating: '4.5',
    reviewCount: 127,
    status: 'approved' as const
  },
  {
    name: 'Champions Sports Complex',
    description: 'Premier multi-sport facility with professional-grade courts and equipment, ideal for competitive training and casual play.',
    address: '654 Champions Road, Electronic City',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560100',
    latitude: '12.8456',
    longitude: '77.6603',
    images: [],
    amenities: ['Wi-Fi', 'Parking', 'Cafeteria', 'Changing Room', 'Coaching Academy', 'Tournament Hosting'],
    operatingHours: {
      'Monday': { open: '06:00', close: '22:00' },
      'Tuesday': { open: '06:00', close: '22:00' },
      'Wednesday': { open: '06:00', close: '22:00' },
      'Thursday': { open: '06:00', close: '22:00' },
      'Friday': { open: '06:00', close: '22:00' },
      'Saturday': { open: '06:00', close: '23:00' },
      'Sunday': { open: '06:00', close: '23:00' }
    },
    rating: '4.7',
    reviewCount: 98,
    status: 'approved' as const
  },
  {
    name: 'Metro Sports Arena',
    description: 'Centrally located sports facility with modern amenities and easy accessibility via public transport.',
    address: '987 Metro Central, MG Road',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560001',
    latitude: '12.9758',
    longitude: '77.6033',
    images: [],
    amenities: ['Wi-Fi', 'Parking', 'Metro Connectivity', 'Changing Room', 'Sports Store', 'Event Hall'],
    operatingHours: {
      'Monday': { open: '06:00', close: '22:00' },
      'Tuesday': { open: '06:00', close: '22:00' },
      'Wednesday': { open: '06:00', close: '22:00' },
      'Thursday': { open: '06:00', close: '22:00' },
      'Friday': { open: '06:00', close: '22:00' },
      'Saturday': { open: '06:00', close: '23:00' },
      'Sunday': { open: '06:00', close: '23:00' }
    },
    rating: '4.4',
    reviewCount: 176,
    status: 'approved' as const
  }
];

export async function seedDatabase() {
  try {
    console.log('Starting database seeding...');

    // Check if seeding is already done
    const existingSports = await db.select().from(sports).limit(1);
    if (existingSports.length > 0) {
      console.log('Database already seeded, skipping...');
      return;
    }

    // Seed sports
    console.log('Seeding sports...');
    for (const sport of sportsData) {
      await db.insert(sports).values(sport);
      console.log(`✓ Seeded sport: ${sport.name}`);
    }

    // Create demo owner user if not exists
    console.log('Creating demo users...');
    const demoOwner = await db.select().from(users).where(eq(users.email, 'demo.owner@quickcourt.com')).limit(1);
    let ownerId = '';
    
    if (demoOwner.length === 0) {
      const [newOwner] = await db.insert(users).values({
        email: 'demo.owner@quickcourt.com',
        firstName: 'Demo',
        lastName: 'Owner',
        role: 'owner',
        walletBalance: '5000.00',
        rewardPoints: 500
      }).returning();
      ownerId = newOwner.id;
      console.log('✓ Created demo owner user');
    } else {
      ownerId = demoOwner[0].id;
      console.log('✓ Demo owner user already exists');
    }

    // Create demo admin user if not exists
    const demoAdmin = await db.select().from(users).where(eq(users.email, 'admin@quickcourt.com')).limit(1);
    
    if (demoAdmin.length === 0) {
      await db.insert(users).values({
        email: 'admin@quickcourt.com',
        firstName: 'System',
        lastName: 'Admin',
        role: 'admin',
        walletBalance: '0.00',
        rewardPoints: 0
      });
      console.log('✓ Created demo admin user');
    } else {
      console.log('✓ Demo admin user already exists');
    }

    // Seed facilities
    console.log('Seeding facilities...');
    for (const facilityData of facilitiesData) {
      const [facility] = await db.insert(facilities).values({
        ...facilityData,
        ownerId
      }).returning();
      
      console.log(`✓ Seeded facility: ${facility.name}`);

      // Add courts for each facility
      const allSports = await db.select().from(sports);
      const sportsForFacility = allSports.slice(0, Math.floor(Math.random() * 4) + 2); // 2-5 sports per facility

      for (let i = 0; i < sportsForFacility.length; i++) {
        const sport = sportsForFacility[i];
        
        // Create 1-3 courts per sport
        const courtsCount = Math.floor(Math.random() * 3) + 1;
        
        for (let j = 0; j < courtsCount; j++) {
          const courtData = {
            facilityId: facility.id,
            sportId: sport.id,
            name: courtsCount > 1 ? `${sport.name} Court ${j + 1}` : `${sport.name} Court`,
            pricePerHour: (Math.floor(Math.random() * 500) + 200).toString(), // Random price between 200-700
            status: Math.random() > 0.1 ? 'active' as const : 'maintenance' as const, // 90% active, 10% maintenance
            images: []
          };

          await db.insert(courts).values(courtData);
          console.log(`  ✓ Added court: ${courtData.name}`);
        }
      }
    }

    console.log('🎉 Database seeding completed successfully!');
    console.log(`📊 Summary:`);
    console.log(`   • ${sportsData.length} sports created`);
    console.log(`   • ${facilitiesData.length} facilities created`);
    console.log(`   • Multiple courts added per facility`);
    console.log(`   • Demo users created for testing`);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}
