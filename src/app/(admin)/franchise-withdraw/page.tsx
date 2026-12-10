"use client";
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import serverCallFuction, { formattedAmountCommas } from '@/lib/constantFunction';
import Button from '@/components/ui/button/Button';
import Input from '@/components/form/input/InputField';
import Badge from '@/components/ui/badge/Badge';
import Alert from '@/components/ui/alert/Alert';
import { Loader2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table';

interface WithdrawRequest {
  id: number;
  amount: number;
  status: string;
  created_at: string;
  updated_at?: string;
  remarks?: string;
}

interface WithdrawListResponse {
  success?: boolean;
  status?: boolean;
  data?: WithdrawRequest[];
  message?: string;
}

interface WalletBalance {
  withdrawable_amount?: number;
  total_balance?: number;
}

const FranchiseWithdrawPage = () => {
  const { user } = useAuth();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [requests, setRequests] = useState<WithdrawRequest[]>([]);
  const [balance, setBalance] = useState<WalletBalance>({});

  const fetchBalance = async () => {
    try {
      const res = await serverCallFuction('GET', 'api/wallet/balance');
      if (res?.success !== false && res?.status !== false) {
        setBalance(res.data || {});
      }
    } catch (error) {
      console.error('Error fetching wallet balance:', error);
    }
  };

  const fetchWithdrawRequests = async () => {
    try {
      const res: WithdrawListResponse = await serverCallFuction('GET', 'api/franchises/me/withdraw-requests');
      if (res?.success !== false && res?.status !== false && res?.data) {
        setRequests(res.data);
      } else {
        setRequests([]);
      }
    } catch (error) {
      console.error('Error fetching withdraw requests:', error);
      setRequests([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    if (amt > ((balance.withdrawable_amount || 0))) {
      setError('Amount exceeds withdrawable balance');
      return;
    }

    setSubmitting(true);
    try {
      const res = await serverCallFuction('POST', 'api/transactions/withdraw', {
        amount: amt,
      });

      if (res?.success === false || res?.status === false) {
        throw new Error(res?.message || 'Withdrawal request failed');
      }

      setSuccess('Withdrawal request submitted successfully');
      setAmount('');
      setSubmitting(false);
      fetchBalance();
      fetchWithdrawRequests();
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'approved':
      case 'paid':
        return 'success';
      case 'pending':
      case 'pending_approval':
        return 'warning';
      case 'rejected':
      case 'failed':
        return 'error';
      default:
        return 'light';
    }
  };

  useEffect(() => {
    fetchBalance();
    fetchWithdrawRequests();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Withdraw Request</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Request withdrawal from your franchise wallet.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-2">
            <span className="text-xs font-medium">{user?.full_name || user?.username}</span>
          </Badge>
        </div>
      </div>

      {error && <Alert variant="error" title="Error" message={error} />}
      {success && <Alert variant="success" title="Success" message={success} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Withdraw Form */}
        <div className="lg:col-span-4">
          <div className="rounded-xl border bg-white p-6 dark:bg-gray-800 dark:border-gray-700">
            <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Request Withdrawal</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Withdrawable balance: <span className="font-bold text-primary">₹{formattedAmountCommas(balance.withdrawable_amount || 0)}</span>
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount</label>
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full dark:bg-gray-700"
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Maximum withdrawable: ₹{formattedAmountCommas(balance.withdrawable_amount || 0)}
              </p>
              <Button
                type="submit"
                variant="primary"
                className="w-full py-3"
                disabled={submitting || !parseFloat(amount) || parseFloat(amount) > (balance.withdrawable_amount || 0)}
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  'Request Withdrawal'
                )}
              </Button>
            </form>
          </div>
        </div>

        {/* Withdraw Request History */}
        <div className="lg:col-span-8">
          <div className="rounded-xl border bg-white overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-white/[0.05]">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Withdrawal History</h2>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : requests.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No withdrawal requests found.</p>
              </div>
            ) : (
              <Table>
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Date</TableCell>
                    <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Amount</TableCell>
                    <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Status</TableCell>
                    <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Remarks</TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {requests.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell className="px-6 py-4 text-gray-500 dark:text-gray-400 text-sm">
                        {req.created_at}
                      </TableCell>
                      <TableCell className="px-6 py-4 font-bold text-right">
                        ₹{formattedAmountCommas(req.amount || 0)}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <Badge variant="solid" size="sm" color={getStatusColor(req.status)}>
                          {req.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-gray-500 dark:text-gray-400 text-sm">
                        {req.remarks || '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FranchiseWithdrawPage;
