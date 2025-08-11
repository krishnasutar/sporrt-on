import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { seedDatabase } from "./seedData";
import { 
  insertFacilitySchema,
  insertCourtSchema,
  insertBookingSchema,
  insertReviewSchema,
  insertSportSchema,
  insertCouponSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Seed database on startup
  try {
    await seedDatabase();
  } catch (error) {
    console.error("Failed to seed database:", error);
  }

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Sports routes
  app.get('/api/sports', async (req, res) => {
    try {
      const sports = await storage.getAllSports();
      res.json(sports);
    } catch (error) {
      console.error("Error fetching sports:", error);
      res.status(500).json({ message: "Failed to fetch sports" });
    }
  });

  app.post('/api/sports', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const sportData = insertSportSchema.parse(req.body);
      const sport = await storage.createSport(sportData);
      res.json(sport);
    } catch (error) {
      console.error("Error creating sport:", error);
      res.status(500).json({ message: "Failed to create sport" });
    }
  });

  // Facility routes
  app.get('/api/facilities', async (req, res) => {
    try {
      const { city, sportType, limit, offset } = req.query;
      const facilities = await storage.getFacilities({
        city: city as string,
        sportType: sportType as string,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      });
      res.json(facilities);
    } catch (error) {
      console.error("Error fetching facilities:", error);
      res.status(500).json({ message: "Failed to fetch facilities" });
    }
  });

  app.get('/api/facilities/:id', async (req, res) => {
    try {
      const facility = await storage.getFacility(req.params.id);
      if (!facility) {
        return res.status(404).json({ message: "Facility not found" });
      }
      
      const courts = await storage.getCourts(facility.id);
      const reviews = await storage.getReviewsByFacility(facility.id);
      
      res.json({ ...facility, courts, reviews });
    } catch (error) {
      console.error("Error fetching facility:", error);
      res.status(500).json({ message: "Failed to fetch facility" });
    }
  });

  app.post('/api/facilities', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const facilityData = insertFacilitySchema.parse({
        ...req.body,
        ownerId: userId,
      });
      
      const facility = await storage.createFacility(facilityData);
      res.json(facility);
    } catch (error) {
      console.error("Error creating facility:", error);
      res.status(500).json({ message: "Failed to create facility" });
    }
  });

  app.get('/api/my-facilities', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const facilities = await storage.getFacilitiesByOwner(userId);
      res.json(facilities);
    } catch (error) {
      console.error("Error fetching facilities:", error);
      res.status(500).json({ message: "Failed to fetch facilities" });
    }
  });

  app.patch('/api/facilities/:id/approve', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const facility = await storage.approveFacility(req.params.id);
      res.json(facility);
    } catch (error) {
      console.error("Error approving facility:", error);
      res.status(500).json({ message: "Failed to approve facility" });
    }
  });

  app.patch('/api/facilities/:id/reject', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const facility = await storage.rejectFacility(req.params.id);
      res.json(facility);
    } catch (error) {
      console.error("Error rejecting facility:", error);
      res.status(500).json({ message: "Failed to reject facility" });
    }
  });

  // Court routes
  app.get('/api/facilities/:facilityId/courts', async (req, res) => {
    try {
      const courts = await storage.getCourts(req.params.facilityId);
      res.json(courts);
    } catch (error) {
      console.error("Error fetching courts:", error);
      res.status(500).json({ message: "Failed to fetch courts" });
    }
  });

  app.get('/api/courts/:id', async (req, res) => {
    try {
      const court = await storage.getCourt(req.params.id);
      if (!court) {
        return res.status(404).json({ message: "Court not found" });
      }
      res.json(court);
    } catch (error) {
      console.error("Error fetching court:", error);
      res.status(500).json({ message: "Failed to fetch court" });
    }
  });

  app.post('/api/facilities/:facilityId/courts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const facility = await storage.getFacility(req.params.facilityId);
      
      if (!facility || (facility.ownerId !== userId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const courtData = insertCourtSchema.parse({
        ...req.body,
        facilityId: req.params.facilityId,
      });
      
      const court = await storage.createCourt(courtData);
      res.json(court);
    } catch (error) {
      console.error("Error creating court:", error);
      res.status(500).json({ message: "Failed to create court" });
    }
  });

  // Booking routes
  app.post('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookingData = insertBookingSchema.parse({
        ...req.body,
        userId,
      });
      
      const booking = await storage.createBooking(bookingData);
      res.json(booking);
    } catch (error) {
      console.error("Error creating booking:", error);
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  app.get('/api/my-bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookings = await storage.getBookingsByUser(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.get('/api/facilities/:facilityId/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const facility = await storage.getFacility(req.params.facilityId);
      
      if (!facility || facility.ownerId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const bookings = await storage.getBookingsByFacility(req.params.facilityId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.patch('/api/bookings/:id/cancel', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const booking = await storage.getBooking(req.params.id);
      
      if (!booking || booking.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const cancelledBooking = await storage.cancelBooking(req.params.id);
      res.json(cancelledBooking);
    } catch (error) {
      console.error("Error cancelling booking:", error);
      res.status(500).json({ message: "Failed to cancel booking" });
    }
  });

  // Review routes
  app.post('/api/facilities/:facilityId/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reviewData = insertReviewSchema.parse({
        ...req.body,
        userId,
        facilityId: req.params.facilityId,
      });
      
      const review = await storage.createReview(reviewData);
      res.json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Wallet routes
  app.get('/api/wallet/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getWalletTransactions(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching wallet transactions:", error);
      res.status(500).json({ message: "Failed to fetch wallet transactions" });
    }
  });

  app.post('/api/wallet/topup', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { amount } = req.body;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
      }
      
      // Update wallet balance
      const user = await storage.updateWalletBalance(userId, amount);
      
      // Create transaction record
      await storage.createWalletTransaction({
        userId,
        type: 'credit',
        amount: amount.toString(),
        description: 'Wallet top-up',
        referenceType: 'topup',
      });
      
      res.json(user);
    } catch (error) {
      console.error("Error topping up wallet:", error);
      res.status(500).json({ message: "Failed to top up wallet" });
    }
  });

  // Dashboard stats routes
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const stats = await storage.getDashboardStats(user.role, userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Coupon routes
  app.get('/api/coupons', async (req, res) => {
    try {
      const { facilityId } = req.query;
      const coupons = await storage.getCoupons(facilityId as string);
      res.json(coupons);
    } catch (error) {
      console.error("Error fetching coupons:", error);
      res.status(500).json({ message: "Failed to fetch coupons" });
    }
  });

  app.post('/api/coupons/validate', async (req, res) => {
    try {
      const { code } = req.body;
      const coupon = await storage.getCoupon(code);
      
      if (!coupon) {
        return res.status(404).json({ message: "Invalid coupon code" });
      }
      
      // Check if coupon is valid (dates, usage limit, etc.)
      const now = new Date();
      if (coupon.validFrom > now || coupon.validTo < now) {
        return res.status(400).json({ message: "Coupon has expired" });
      }
      
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        return res.status(400).json({ message: "Coupon usage limit reached" });
      }
      
      res.json(coupon);
    } catch (error) {
      console.error("Error validating coupon:", error);
      res.status(500).json({ message: "Failed to validate coupon" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
