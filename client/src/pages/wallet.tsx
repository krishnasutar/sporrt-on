import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import MobileNav from "@/components/mobile-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Wallet, 
  CreditCard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Gift,
  Plus,
  TrendingUp,
  History
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";

export default function WalletPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [topupAmount, setTopupAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("upi");

  const { data: transactions, isLoading: transactionsLoading, error: transactionsError } = useQuery({
    queryKey: ["/api/wallet/transactions"],
    retry: false,
  });

  const topupMutation = useMutation({
    mutationFn: async (amount: number) => {
      const response = await apiRequest('POST', '/api/wallet/topup', { amount });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Wallet Topped Up!",
        description: `₹${topupAmount} has been added to your wallet.`,
      });
      setTopupAmount("");
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/transactions'] });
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
          title: "Top-up Failed",
          description: "Unable to add money to wallet. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (transactionsError && isUnauthorizedError(transactionsError as Error)) {
      toast({
        title: "Session Expired",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [transactionsError, toast]);

  const handleTopup = () => {
    const amount = parseFloat(topupAmount);
    if (!amount || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than ₹0.",
        variant: "destructive",
      });
      return;
    }

    if (amount < 10) {
      toast({
        title: "Minimum Amount",
        description: "Minimum top-up amount is ₹10.",
        variant: "destructive",
      });
      return;
    }

    topupMutation.mutate(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTransactionIcon = (type: string, referenceType?: string) => {
    if (type === 'credit') {
      if (referenceType === 'topup') return <ArrowDownLeft className="w-4 h-4 text-green-600" />;
      if (referenceType === 'reward') return <Gift className="w-4 h-4 text-purple-600" />;
      return <ArrowDownLeft className="w-4 h-4 text-green-600" />;
    }
    return <ArrowUpRight className="w-4 h-4 text-red-600" />;
  };

  const quickAmounts = [100, 500, 1000, 2000, 5000];

  if (transactionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">QuickWallet</h1>
          <p className="text-gray-600">Manage your wallet balance and transactions</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Wallet Balance & Top-up */}
          <div className="lg:col-span-2 space-y-6">
            {/* Wallet Balance */}
            <Card className="bg-gradient-to-br from-primary to-purple-700 text-white">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                      <Wallet className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">Current Balance</h3>
                      <p className="text-purple-200 text-sm">Available for bookings</p>
                    </div>
                  </div>
                  <TrendingUp className="w-6 h-6 text-purple-200" />
                </div>
                
                <div className="text-4xl font-bold mb-4">₹{user?.walletBalance || '0'}</div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-200 text-sm">Reward Points</p>
                    <p className="text-xl font-semibold">{user?.rewardPoints || 0} points</p>
                    <p className="text-purple-200 text-xs">≈ ₹{Math.floor((user?.rewardPoints || 0) / 10)} value</p>
                  </div>
                  <Button 
                    variant="secondary" 
                    size="sm"
                    className="bg-white bg-opacity-20 hover:bg-white hover:bg-opacity-30 border-0"
                  >
                    <Gift className="w-4 h-4 mr-2" />
                    Redeem
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Add Money */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Plus className="w-5 h-5 text-primary" />
                  <span>Add Money to Wallet</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="amount">Enter Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="₹ 0"
                    value={topupAmount}
                    onChange={(e) => setTopupAmount(e.target.value)}
                    min="10"
                    max="50000"
                  />
                  <p className="text-sm text-gray-500">Minimum: ₹10 | Maximum: ₹50,000</p>
                </div>
                
                {/* Quick Amount Buttons */}
                <div className="space-y-2">
                  <Label>Quick Select</Label>
                  <div className="grid grid-cols-5 gap-2">
                    {quickAmounts.map((amount) => (
                      <Button
                        key={amount}
                        variant="outline"
                        size="sm"
                        onClick={() => setTopupAmount(amount.toString())}
                        className="text-sm"
                      >
                        ₹{amount}
                      </Button>
                    ))}
                  </div>
                </div>
                
                {/* Payment Method */}
                <div className="space-y-2">
                  <Label>Payment Method</Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="upi">
                        <div className="flex items-center space-x-2">
                          <span>UPI</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="card">
                        <div className="flex items-center space-x-2">
                          <CreditCard className="w-4 h-4" />
                          <span>Credit/Debit Card</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="netbanking">Net Banking</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  className="w-full"
                  onClick={handleTopup}
                  disabled={!topupAmount || topupMutation.isPending}
                >
                  {topupMutation.isPending ? 'Processing...' : `Add ₹${topupAmount || '0'} to Wallet`}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions & Info */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <Gift className="w-4 h-4 mr-3" />
                  Redeem Reward Points
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <History className="w-4 h-4 mr-3" />
                  Download Statement
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <CreditCard className="w-4 h-4 mr-3" />
                  Auto Top-up Settings
                </Button>
              </CardContent>
            </Card>

            {/* Wallet Benefits */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Wallet Benefits</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Instant Bookings</p>
                      <p className="text-xs text-gray-500">Skip payment steps with wallet balance</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Cashback Rewards</p>
                      <p className="text-xs text-gray-500">Earn points on every transaction</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Split Payments</p>
                      <p className="text-xs text-gray-500">Share costs with friends easily</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Transaction History */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <History className="w-5 h-5 text-primary" />
              <span>Transaction History</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!transactions || transactions.length === 0 ? (
              <div className="text-center py-12">
                <Wallet className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Transactions Yet</h3>
                <p className="text-gray-600">Your wallet transaction history will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {transactions.map((transaction: any) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                        {getTransactionIcon(transaction.type, transaction.referenceType)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {transaction.description || 
                           (transaction.type === 'credit' ? 'Money Added' : 'Payment Made')}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatDate(transaction.createdAt)}
                        </p>
                        {transaction.referenceId && (
                          <p className="text-xs text-gray-400 font-mono">
                            ID: {transaction.referenceId}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className={`font-semibold ${
                        transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'credit' ? '+' : '-'}₹{transaction.amount}
                      </div>
                      {transaction.referenceType && (
                        <Badge variant="secondary" className="text-xs mt-1">
                          {transaction.referenceType.charAt(0).toUpperCase() + transaction.referenceType.slice(1)}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <MobileNav />
    </div>
  );
}
