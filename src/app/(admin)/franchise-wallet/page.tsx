"use client";
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import serverCallFuction, { formattedAmountCommas } from '@/lib/constantFunction';
import Button from '@/components/ui/button/Button';
import Badge from '@/components/ui/badge/Badge';
import Alert from '@/components/ui/alert/Alert';
import { Loader2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table';

interface WalletBalance {
  total_balance?: number;
  pending_balance?: number;
  available_balance?: number;
  withdrawable_amount?: number;
  lifetime_commission?: number;
  total_tds_deducted?: number;
  total_transactions?: number;
}

interface WalletTransaction {
  id: number;
  amount: number;
  type: string;
  category: string;
  status: string;
  remarks?: string;
  order_id?: number;
  created_at: string;
}

interface WalletHistoryResponse {
  success?: boolean;
  status?: boolean;
  data?: WalletTransaction[];
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

const FranchiseWalletPage = () => {
  const { user } = useAuth();
  const [balance, setBalance] = useState<WalletBalance>({});
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [total, setTotal] = useState(0);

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

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ page: page.toString(), limit: limit.toString() }).toString();
      const res: WalletHistoryResponse = await serverCallFuction('GET', `api/wallet/history?${query}`);

      if (res?.success !== false && res?.status !== false && res?.data) {
        setTransactions(res.data);
        const pagination = res.pagination;
        setTotal(pagination?.total || 0);
      } else {
        setTransactions([]);
        setTotal(0);
      }
    } catch (error) {
      console.error('Error fetching wallet history:', error);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalance();
    fetchTransactions();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [page]);

  const totalPages = Math.ceil(total / limit);

  const getTypeColor = (type: string) => {
    return type === 'credit' ? 'success' : 'error';
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Wallet</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Your franchise wallet balance and transaction history.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-2">
            <span className="text-xs font-medium">{user?.full_name || user?.username}</span>
          </Badge>
        </div>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total Balance</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            ₹{formattedAmountCommas(balance.total_balance || 0)}
          </p>
        </div>
        <div className="p-5 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Pending Balance</p>
          <p className="text-2xl font-bold text-warning">
            ₹{formattedAmountCommas(balance.pending_balance || 0)}
          </p>
        </div>
        <div className="p-5 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Available Balance</p>
          <p className="text-2xl font-bold text-success">
            ₹{formattedAmountCommas(balance.available_balance || 0)}
          </p>
        </div>
        <div className="p-5 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Withdrawable Amount</p>
          <p className="text-2xl font-bold text-primary">
            ₹{formattedAmountCommas(balance.withdrawable_amount || 0)}
          </p>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Lifetime Commission</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            ₹{formattedAmountCommas(balance.lifetime_commission || 0)}
          </p>
        </div>
        <div className="p-4 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total TDS Deducted</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            ₹{formattedAmountCommas(balance.total_tds_deducted || 0)}
          </p>
        </div>
        <div className="p-4 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total Transactions</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {balance.total_transactions || 0}
          </p>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-xl border bg-white overflow-hidden dark:bg-gray-800 dark:border-gray-700">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-white/[0.05]">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Transaction History</h2>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No transactions found.</p>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Date</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Type</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Category</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Amount</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Status</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Remarks</TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {transactions.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell className="px-6 py-4 text-gray-500 dark:text-gray-400 text-sm">
                      {txn.created_at}
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <Badge variant="solid" size="sm" color={getTypeColor(txn.type)}>
                        {txn.type.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-gray-700 dark:text-gray-300 text-sm capitalize">
                      {txn.category}
                    </TableCell>
                    <TableCell className="px-6 py-4 font-bold text-right">
                      {txn.type === 'credit' ? '+' : '-'}{' '}
                      ₹{formattedAmountCommas(Math.abs(txn.amount || 0))}
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <Badge variant="solid" size="sm" color={txn.status === 'pending' ? 'warning' : 'success'}>
                        {txn.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-gray-500 dark:text-gray-400 text-sm">
                      {txn.remarks || '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-2 border-t border-gray-100 dark:border-white/[0.05]">
                <div className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                    disabled={page === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default FranchiseWalletPage;
