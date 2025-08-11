import {
  users,
  facilities,
  courts,
  bookings,
  sports,
  reviews,
  coupons,
  walletTransactions,
  type User,
  type UpsertUser,
  type Facility,
  type InsertFacility,
  type Court,
  type InsertCourt,
  type Booking,
  type InsertBooking,
  type Sport,
  type InsertSport,
  type Review,
  type InsertReview,
  type Coupon,
  type InsertCoupon,
  type WalletTransaction,
  type InsertWalletTransaction,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, sql, and, or, gte, lte, like, count } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Sports operations
  getAllSports(): Promise<Sport[]>;
  createSport(sport: InsertSport): Promise<Sport>;
  
  // Facility operations
  getFacilities(params?: {
    city?: string;
    sportType?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<Facility[]>;
  getFacility(id: string): Promise<Facility | undefined>;
  createFacility(facility: InsertFacility): Promise<Facility>;
  updateFacility(id: string, facility: Partial<InsertFacility>): Promise<Facility>;
  getFacilitiesByOwner(ownerId: string): Promise<Facility[]>;
  approveFacility(id: string): Promise<Facility>;
  rejectFacility(id: string): Promise<Facility>;
  
  // Court operations
  getCourts(facilityId: string): Promise<Court[]>;
  getCourt(id: string): Promise<Court | undefined>;
  createCourt(court: InsertCourt): Promise<Court>;
  updateCourt(id: string, court: Partial<InsertCourt>): Promise<Court>;
  
  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBooking(id: string): Promise<Booking | undefined>;
  getBookingsByUser(userId: string): Promise<Booking[]>;
  getBookingsByFacility(facilityId: string): Promise<Booking[]>;
  cancelBooking(id: string): Promise<Booking>;
  getBookingStats(facilityId?: string): Promise<{
    totalBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    revenue: number;
  }>;
  
  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByFacility(facilityId: string): Promise<Review[]>;
  
  // Coupon operations
  getCoupons(facilityId?: string): Promise<Coupon[]>;
  getCoupon(code: string): Promise<Coupon | undefined>;
  createCoupon(coupon: InsertCoupon): Promise<Coupon>;
  
  // Wallet operations
  updateWalletBalance(userId: string, amount: number): Promise<User>;
  createWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction>;
  getWalletTransactions(userId: string): Promise<WalletTransaction[]>;
  
  // Analytics
  getDashboardStats(role: string, userId?: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }
  
  // Sports operations
  async getAllSports(): Promise<Sport[]> {
    return await db.select().from(sports).orderBy(asc(sports.name));
  }
  
  async createSport(sport: InsertSport): Promise<Sport> {
    const [newSport] = await db.insert(sports).values(sport).returning();
    return newSport;
  }
  
  // Facility operations
  async getFacilities(params?: {
    city?: string;
    sportType?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<Facility[]> {
    let query = db
      .select()
      .from(facilities)
      .where(and(
        eq(facilities.status, 'approved'),
        eq(facilities.isActive, true)
      ));
    
    if (params?.city) {
      query = query.where(like(facilities.city, `%${params.city}%`));
    }
    
    if (params?.limit) {
      query = query.limit(params.limit);
    }
    
    if (params?.offset) {
      query = query.offset(params.offset);
    }
    
    return await query.orderBy(desc(facilities.rating));
  }
  
  async getFacility(id: string): Promise<Facility | undefined> {
    const [facility] = await db.select().from(facilities).where(eq(facilities.id, id));
    return facility;
  }
  
  async createFacility(facility: InsertFacility): Promise<Facility> {
    const [newFacility] = await db.insert(facilities).values(facility).returning();
    return newFacility;
  }
  
  async updateFacility(id: string, facility: Partial<InsertFacility>): Promise<Facility> {
    const [updated] = await db
      .update(facilities)
      .set({ ...facility, updatedAt: new Date() })
      .where(eq(facilities.id, id))
      .returning();
    return updated;
  }
  
  async getFacilitiesByOwner(ownerId: string): Promise<Facility[]> {
    return await db
      .select()
      .from(facilities)
      .where(eq(facilities.ownerId, ownerId))
      .orderBy(desc(facilities.createdAt));
  }
  
  async approveFacility(id: string): Promise<Facility> {
    const [updated] = await db
      .update(facilities)
      .set({ status: 'approved', updatedAt: new Date() })
      .where(eq(facilities.id, id))
      .returning();
    return updated;
  }
  
  async rejectFacility(id: string): Promise<Facility> {
    const [updated] = await db
      .update(facilities)
      .set({ status: 'rejected', updatedAt: new Date() })
      .where(eq(facilities.id, id))
      .returning();
    return updated;
  }
  
  // Court operations
  async getCourts(facilityId: string): Promise<Court[]> {
    return await db
      .select()
      .from(courts)
      .where(eq(courts.facilityId, facilityId))
      .orderBy(asc(courts.name));
  }
  
  async getCourt(id: string): Promise<Court | undefined> {
    const [court] = await db.select().from(courts).where(eq(courts.id, id));
    return court;
  }
  
  async createCourt(court: InsertCourt): Promise<Court> {
    const [newCourt] = await db.insert(courts).values(court).returning();
    return newCourt;
  }
  
  async updateCourt(id: string, court: Partial<InsertCourt>): Promise<Court> {
    const [updated] = await db
      .update(courts)
      .set({ ...court, updatedAt: new Date() })
      .where(eq(courts.id, id))
      .returning();
    return updated;
  }
  
  // Booking operations
  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }
  
  async getBooking(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking;
  }
  
  async getBookingsByUser(userId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(eq(bookings.userId, userId))
      .orderBy(desc(bookings.createdAt));
  }
  
  async getBookingsByFacility(facilityId: string): Promise<Booking[]> {
    return await db
      .select({
        booking: bookings,
        court: courts,
      })
      .from(bookings)
      .leftJoin(courts, eq(bookings.courtId, courts.id))
      .where(eq(courts.facilityId, facilityId))
      .orderBy(desc(bookings.createdAt));
  }
  
  async cancelBooking(id: string): Promise<Booking> {
    const [updated] = await db
      .update(bookings)
      .set({ bookingStatus: 'cancelled', updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return updated;
  }
  
  async getBookingStats(facilityId?: string): Promise<{
    totalBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    revenue: number;
  }> {
    let query = db.select({
      totalBookings: count(),
      completedBookings: count(sql`CASE WHEN ${bookings.bookingStatus} = 'completed' THEN 1 END`),
      cancelledBookings: count(sql`CASE WHEN ${bookings.bookingStatus} = 'cancelled' THEN 1 END`),
      revenue: sql<number>`SUM(${bookings.finalAmount})`
    }).from(bookings);
    
    if (facilityId) {
      query = query
        .leftJoin(courts, eq(bookings.courtId, courts.id))
        .where(eq(courts.facilityId, facilityId));
    }
    
    const [stats] = await query;
    return {
      totalBookings: stats.totalBookings,
      completedBookings: stats.completedBookings,
      cancelledBookings: stats.cancelledBookings,
      revenue: Number(stats.revenue) || 0,
    };
  }
  
  // Review operations
  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }
  
  async getReviewsByFacility(facilityId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.facilityId, facilityId))
      .orderBy(desc(reviews.createdAt));
  }
  
  // Coupon operations
  async getCoupons(facilityId?: string): Promise<Coupon[]> {
    let query = db.select().from(coupons).where(eq(coupons.isActive, true));
    
    if (facilityId) {
      query = query.where(eq(coupons.facilityId, facilityId));
    }
    
    return await query.orderBy(desc(coupons.createdAt));
  }
  
  async getCoupon(code: string): Promise<Coupon | undefined> {
    const [coupon] = await db
      .select()
      .from(coupons)
      .where(and(
        eq(coupons.code, code),
        eq(coupons.isActive, true)
      ));
    return coupon;
  }
  
  async createCoupon(coupon: InsertCoupon): Promise<Coupon> {
    const [newCoupon] = await db.insert(coupons).values(coupon).returning();
    return newCoupon;
  }
  
  // Wallet operations
  async updateWalletBalance(userId: string, amount: number): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({
        walletBalance: sql`${users.walletBalance} + ${amount}`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }
  
  async createWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction> {
    const [newTransaction] = await db.insert(walletTransactions).values(transaction).returning();
    return newTransaction;
  }
  
  async getWalletTransactions(userId: string): Promise<WalletTransaction[]> {
    return await db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.userId, userId))
      .orderBy(desc(walletTransactions.createdAt));
  }
  
  // Analytics
  async getDashboardStats(role: string, userId?: string): Promise<any> {
    if (role === 'admin') {
      const [userStats] = await db.select({ count: count() }).from(users);
      const [facilityStats] = await db.select({ count: count() }).from(facilities).where(eq(facilities.status, 'approved'));
      const bookingStats = await this.getBookingStats();
      
      return {
        totalUsers: userStats.count,
        totalFacilities: facilityStats.count,
        totalBookings: bookingStats.totalBookings,
        totalRevenue: bookingStats.revenue,
      };
    }
    
    if (role === 'owner' && userId) {
      const facilities = await this.getFacilitiesByOwner(userId);
      let totalRevenue = 0;
      let totalBookings = 0;
      
      for (const facility of facilities) {
        const stats = await this.getBookingStats(facility.id);
        totalRevenue += stats.revenue;
        totalBookings += stats.totalBookings;
      }
      
      return {
        totalFacilities: facilities.length,
        totalBookings,
        totalRevenue,
        facilities,
      };
    }
    
    return {};
  }
}

export const storage = new DatabaseStorage();
