import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import Navigation from "@/components/navigation";
import MobileNav from "@/components/mobile-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Building2, 
  Calendar, 
  TrendingUp,
  Search,
  Eye,
  Ban,
  CheckCircle,
  Shield,
  AlertCircle,
  Activity
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");

  const { data: dashboardStats, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    retry: false,
  });

  const approveFacilityMutation = useMutation({
    mutationFn: async (facilityId: string) => {
      const response = await apiRequest('PATCH', `/api/facilities/${facilityId}/approve`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Facility Approved",
        description: "The facility has been successfully approved.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Session Expired",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Approval Failed",
          description: "Unable to approve facility. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  const rejectFacilityMutation = useMutation({
    mutationFn: async (facilityId: string) => {
      const response = await apiRequest('PATCH', `/api/facilities/${facilityId}/reject`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Facility Rejected",
        description: "The facility has been rejected.",
        variant: "destructive",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Session Expired",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Rejection Failed",
          description: "Unable to reject facility. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (statsError && isUnauthorizedError(statsError as Error)) {
      toast({
        title: "Session Expired",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [statsError, toast]);

  if (statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Redirect if not admin
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-8">This page is only accessible to system administrators.</p>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const stats = dashboardStats || {};

  // Mock data for pending facilities and users
  const pendingFacilities = [
    {
      id: '1',
      name: 'Elite Sports Complex',
      owner: 'Sports Ventures Ltd.',
      location: 'Whitefield, Bangalore',
      courts: 8,
      priceRange: '₹300 - ₹1,200/hr',
      submittedDays: 2,
      sports: ['Basketball', 'Tennis', 'Swimming']
    },
    {
      id: '2', 
      name: 'Champion Sports Hub',
      owner: 'Urban Sports Pvt Ltd.',
      location: 'Electronic City, Bangalore',
      courts: 12,
      priceRange: '₹250 - ₹800/hr',
      submittedDays: 5,
      sports: ['Basketball', 'Badminton', 'Squash']
    }
  ];

  const usersList = [
    {
      id: '1',
      name: 'Rajesh Kumar',
      email: 'rajesh@example.com',
      role: 'user',
      bookings: 47,
      status: 'active',
      avatar: null
    },
    {
      id: '2',
      name: 'Priya Sharma', 
      email: 'priya@example.com',
      role: 'owner',
      bookings: 0,
      status: 'active',
      avatar: null
    },
    {
      id: '3',
      name: 'Amit Patel',
      email: 'amit@example.com', 
      role: 'user',
      bookings: 23,
      status: 'banned',
      avatar: null
    }
  ];

  const filteredUsers = usersList.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = userRoleFilter === 'all' || user.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage platform operations and monitor system health</p>
        </div>

        {/* Admin KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Total Users</p>
                  <p className="text-3xl font-bold">{stats.totalUsers || 0}</p>
                  <p className="text-blue-200 text-sm">+245 this week</p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">Active Facilities</p>
                  <p className="text-3xl font-bold">{stats.totalFacilities || 0}</p>
                  <p className="text-green-200 text-sm">12 pending approval</p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Total Bookings</p>
                  <p className="text-3xl font-bold">{stats.totalBookings || 0}</p>
                  <p className="text-purple-200 text-sm">+18% this month</p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <Calendar className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm font-medium">Revenue (Monthly)</p>
                  <p className="text-3xl font-bold">₹{(stats.totalRevenue || 0).toFixed(0)}</p>
                  <p className="text-orange-200 text-sm">+22% growth</p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="facilities" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="facilities">Facility Approvals</TabsTrigger>
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="system">System Health</TabsTrigger>
          </TabsList>

          <TabsContent value="facilities" className="space-y-6">
            {/* Pending Facility Approvals */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold text-gray-900">Pending Facility Approvals</CardTitle>
                  <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                    {pendingFacilities.length} Pending
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {pendingFacilities.length === 0 ? (
                  <div className="text-center py-12">
                    <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Pending Approvals</h3>
                    <p className="text-gray-600">All facility submissions have been reviewed.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingFacilities.map((facility) => (
                      <div key={facility.id} className="border border-gray-200 rounded-xl p-4">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex space-x-4">
                            <div className="w-16 h-16 bg-gray-200 rounded-xl"></div>
                            <div>
                              <h4 className="font-bold text-lg text-gray-900">{facility.name}</h4>
                              <p className="text-gray-600 text-sm">Submitted by: {facility.owner}</p>
                              <p className="text-gray-500 text-sm">Location: {facility.location}</p>
                              <div className="flex space-x-2 mt-2">
                                {facility.sports.map((sport, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs">
                                    {sport}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button 
                              size="sm"
                              className="bg-secondary hover:bg-secondary/90"
                              onClick={() => approveFacilityMutation.mutate(facility.id)}
                              disabled={approveFacilityMutation.isPending}
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </Button>
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={() => rejectFacilityMutation.mutate(facility.id)}
                              disabled={rejectFacilityMutation.isPending}
                            >
                              Reject
                            </Button>
                            <Button variant="outline" size="sm">
                              Details
                            </Button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Courts:</span>
                            <span className="font-medium text-gray-900 ml-2">{facility.courts} courts</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Pricing Range:</span>
                            <span className="font-medium text-gray-900 ml-2">{facility.priceRange}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Submitted:</span>
                            <span className="font-medium text-gray-900 ml-2">{facility.submittedDays} days ago</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            {/* User Management */}
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                  <CardTitle className="text-lg font-bold text-gray-900">User Management</CardTitle>
                  <div className="flex space-x-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                    <Select value={userRoleFilter} onValueChange={setUserRoleFilter}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Roles</SelectItem>
                        <SelectItem value="user">Users</SelectItem>
                        <SelectItem value="owner">Owners</SelectItem>
                        <SelectItem value="banned">Banned</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left border-b border-gray-200">
                        <th className="pb-3 text-sm font-medium text-gray-500">User</th>
                        <th className="pb-3 text-sm font-medium text-gray-500">Role</th>
                        <th className="pb-3 text-sm font-medium text-gray-500">Bookings</th>
                        <th className="pb-3 text-sm font-medium text-gray-500">Status</th>
                        <th className="pb-3 text-sm font-medium text-gray-500">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredUsers.map((user) => (
                        <tr key={user.id}>
                          <td className="py-4">
                            <div className="flex items-center space-x-3">
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={user.avatar || undefined} />
                                <AvatarFallback className="bg-primary text-white">
                                  {user.name.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-gray-900">{user.name}</p>
                                <p className="text-sm text-gray-500">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4">
                            <Badge 
                              variant="secondary"
                              className={
                                user.role === 'owner' 
                                  ? 'bg-purple-100 text-purple-800'
                                  : 'bg-blue-100 text-blue-800'
                              }
                            >
                              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                            </Badge>
                          </td>
                          <td className="py-4 text-gray-900 font-medium">
                            {user.role === 'user' ? user.bookings : '-'}
                          </td>
                          <td className="py-4">
                            <Badge 
                              variant="secondary"
                              className={
                                user.status === 'active' 
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }
                            >
                              {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                            </Badge>
                          </td>
                          <td className="py-4">
                            <div className="flex space-x-2">
                              <Button variant="ghost" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                              {user.status === 'active' ? (
                                <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                                  <Ban className="w-4 h-4" />
                                </Button>
                              ) : (
                                <Button variant="ghost" size="sm" className="text-green-600 hover:text-green-700">
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* System Health */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-gray-900">System Health</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="font-medium text-gray-900">Database</span>
                      </div>
                      <span className="text-sm text-green-700 font-medium">Operational</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="font-medium text-gray-900">Payment Gateway</span>
                      </div>
                      <span className="text-sm text-green-700 font-medium">Operational</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <span className="font-medium text-gray-900">WhatsApp API</span>
                      </div>
                      <span className="text-sm text-yellow-700 font-medium">Degraded</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="font-medium text-gray-900">Notifications</span>
                      </div>
                      <span className="text-sm text-green-700 font-medium">Operational</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-gray-900">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="text-sm text-gray-900">New facility "Sports Arena Pro" approved</p>
                        <p className="text-xs text-gray-500">2 minutes ago</p>
                      </div>
                    </div>
                    
                    <div className="flex space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="text-sm text-gray-900">User "Rajesh Kumar" registration completed</p>
                        <p className="text-xs text-gray-500">15 minutes ago</p>
                      </div>
                    </div>
                    
                    <div className="flex space-x-3">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="text-sm text-gray-900">Payment dispute reported for booking #QC12345</p>
                        <p className="text-xs text-gray-500">1 hour ago</p>
                      </div>
                    </div>
                    
                    <div className="flex space-x-3">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="text-sm text-gray-900">Facility "Champion Sports Hub" submitted for review</p>
                        <p className="text-xs text-gray-500">3 hours ago</p>
                      </div>
                    </div>
                    
                    <div className="flex space-x-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="text-sm text-gray-900">System maintenance completed successfully</p>
                        <p className="text-xs text-gray-500">6 hours ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <MobileNav />
    </div>
  );
}
