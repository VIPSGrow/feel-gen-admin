"use client";
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import serverCallFuction, { formattedAmountCommas, date_formate } from '@/lib/constantFunction';
import Button from '@/components/ui/button/Button';
import Badge from '@/components/ui/badge/Badge';
import Alert from '@/components/ui/alert/Alert';
import { Loader2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table';
import Input from '@/components/form/input/InputField';

interface SalesReport {
  total_orders?: number;
  total_sales?: number;
  total_commission?: number;
  total_tax?: number;
  total_shipping?: number;
  orders_by_status?: Array<{ status: string; count: number }>;
  orders_by_payment?: Array<{ method: string; count: number }>;
  recent_orders?: Array<{
    order_id: string;
    customer_name?: string;
    total_amount: number;
    order_status: string;
    payment_status: string;
    created_at: string;
  }>;
}

interface SalesReportResponse {
  success?: boolean;
  status?: boolean;
  data?: SalesReport;
  message?: string;
}

const FranchiseSalesReportPage = () => {
  const { user } = useAuth();
  const [report, setReport] = useState<SalesReport>({});
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState('');

  const fetchReport = async () => {
    setLoading(true);
    setError('');
    try {
      const query = new URLSearchParams();
      if (startDate) query.set('start_date', startDate);
      if (endDate) query.set('end_date', endDate);

      const res: SalesReportResponse = await serverCallFuction('GET', `api/franchises/me/sales-report?${query.toString()}`);

      if (res?.success !== false && res?.status !== false && res?.data) {
        setReport(res.data);
      } else {
        setError(res?.message || 'Failed to fetch sales report');
        setReport({});
      }
    } catch (error) {
      setError('Error fetching sales report');
      console.error('Error fetching sales report:', error);
      setReport({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [startDate, endDate]);

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
      case 'shipped':
      case 'delivered':
      case 'paid':
        return 'success';
      case 'pending':
      case 'unpaid':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'light';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Sales Report</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Your franchise POS sales summary and performance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-2">
            <span className="text-xs font-medium">{user?.full_name || user?.username}</span>
          </Badge>
        </div>
      </div>

      {error && <Alert variant="error" title="Error" message={error} />}

      {/* Date Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative w-full sm:w-64">
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full dark:bg-gray-700"
          />
        </div>
        <div className="relative w-full sm:w-64">
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full dark:bg-gray-700"
          />
        </div>
        <Button onClick={fetchReport} variant="primary">
          Refresh Report
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total Orders</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {report.total_orders || 0}
          </p>
        </div>
        <div className="p-5 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total Sales</p>
          <p className="text-2xl font-bold text-success">
            ₹{formattedAmountCommas(report.total_sales || 0)}
          </p>
        </div>
        <div className="p-5 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Franchise Commission</p>
          <p className="text-2xl font-bold text-primary">
            ₹{formattedAmountCommas(report.total_commission || 0)}
          </p>
        </div>
        <div className="p-5 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Tax + Shipping</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            ₹{formattedAmountCommas((report.total_tax || 0) + (report.total_shipping || 0))}
          </p>
        </div>
      </div>

      {/* Orders by Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="rounded-xl border bg-white overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-white/[0.05]">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Orders by Status</h2>
            </div>
            <div className="p-4">
              {(report.orders_by_status || []).length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No data</p>
              ) : (
                <div className="space-y-3">
                  {(report.orders_by_status || []).map((item) => (
                    <div key={item.status} className="flex justify-between items-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700/30">
                      <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">{item.status}</span>
                      <Badge variant="solid" size="sm" color={getStatusColor(item.status)}>
                        {item.count}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="rounded-xl border bg-white overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-white/[0.05]">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Orders by Payment</h2>
            </div>
            <div className="p-4">
              {(report.orders_by_payment || []).length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No data</p>
              ) : (
                <div className="space-y-3">
                  {(report.orders_by_payment || []).map((item) => (
                    <div key={item.method} className="flex justify-between items-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700/30">
                      <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">{item.method}</span>
                      <Badge variant="outline" size="sm">{item.count}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-xl border bg-white overflow-hidden dark:bg-gray-800 dark:border-gray-700">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-white/[0.05]">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Orders</h2>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (report.recent_orders || []).length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No recent orders found.</p>
          </div>
        ) : (
          <Table>
            <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
              <TableRow>
                <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Order ID</TableCell>
                <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Customer</TableCell>
                <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Amount</TableCell>
                <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Status</TableCell>
                <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Payment</TableCell>
                <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Date</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
              {(report.recent_orders || []).map((order) => (
                <TableRow key={order.order_id}>
                  <TableCell className="px-6 py-4 font-bold">#{order.order_id}</TableCell>
                  <TableCell className="px-6 py-4 text-gray-700 dark:text-gray-300">
                    {order.customer_name || '-'}
                  </TableCell>
                  <TableCell className="px-6 py-4 font-bold text-right">
                    ₹{formattedAmountCommas(order.total_amount || 0)}
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge variant="solid" size="sm" color={getStatusColor(order.order_status)}>
                      {order.order_status}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge variant="solid" size="sm" color={getStatusColor(order.payment_status)}>
                      {order.payment_status}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-gray-500 dark:text-gray-400 text-sm">
                    {date_formate(order.created_at)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

export default FranchiseSalesReportPage;
