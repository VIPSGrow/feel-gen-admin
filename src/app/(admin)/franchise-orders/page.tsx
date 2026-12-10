"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import serverCallFuction, { formattedAmountCommas, date_formate } from '@/lib/constantFunction';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table';
import Input from '@/components/form/input/InputField';
import Button from '@/components/ui/button/Button';
import Badge from '@/components/ui/badge/Badge';
import Alert from '@/components/ui/alert/Alert';
import { Search, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

interface FranchiseOrder {
  id: number;
  order_id: string;
  customer_id: number;
  customer_name?: string;
  customer_phone?: string;
  sub_total: number;
  tax_amount: number;
  shipping_charges: number;
  discount: number;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  created_at: string;
  items?: Array<{
    product_name: string;
    qty: number;
    unit_price: number;
    total_item_price: number;
  }>;
}

interface OrdersApiResponse {
  success?: boolean;
  status?: boolean;
  data?: FranchiseOrder[];
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

const FranchiseOrdersPage = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [orders, setOrders] = useState<FranchiseOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'delivered' | 'cancelled'>('all');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
        ...(statusFilter !== 'all' && { order_status: statusFilter }),
      }).toString();

      const res: OrdersApiResponse = await serverCallFuction('GET', `api/franchises/me/orders?${query}`);

      if (res?.success !== false && res?.status !== false && res?.data) {
        setOrders(res.data);
        const pagination = res.pagination;
        setTotal(pagination?.total || 0);
      } else {
        setOrders([]);
        setTotal(0);
      }
    } catch (error) {
      console.error('Error fetching franchise orders:', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, search, statusFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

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

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Orders</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Orders created through your franchise POS.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-2">
            <span className="text-xs font-medium">{user?.full_name || user?.username}</span>
          </Badge>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search orders by ID or customer..."
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            className="pl-10 w-full dark:bg-gray-700"
          />
        </div>
        <div className="relative w-full md:w-60">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:text-white bg-white appearance-none pr-10"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No orders found.</p>
        </div>
      ) : (
        <>
          <div className="rounded-md border bg-white overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Sr. No.</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Order ID</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Customer</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Items</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Total</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Payment</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Status</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Date</TableCell>
                  <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Actions</TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {orders.map((order, index) => (
                  <TableRow key={order.id || index}>
                    <TableCell className="px-6 py-4 font-bold">
                      {(page - 1) * limit + index + 1}
                    </TableCell>
                    <TableCell className="px-6 py-4 font-bold">
                      #{order.order_id}
                      <br />
                      <span className="text-xs text-gray-500 dark:text-gray-400">{date_formate(order.created_at)}</span>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="font-medium">{order.customer_name || 'Customer #' + order.customer_id}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {order.customer_phone || '-'}
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      {order.items?.length || 0} item(s)
                    </TableCell>
                    <TableCell className="px-6 py-4 font-bold">
                      ₹{formattedAmountCommas(order.total_amount || 0)}
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <Badge variant="solid" size="sm" color={getStatusColor(order.payment_status)}>
                        {order.payment_status.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <Badge variant="solid" size="sm" color={getStatusColor(order.order_status)}>
                        {order.order_status.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-gray-500 dark:text-gray-400">
                      {date_formate(order.created_at)}
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/franchises/me/orders/${order.order_id}`)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-2">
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
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default FranchiseOrdersPage;
