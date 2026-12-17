"use client";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import serverCallFuction, { date_formate, formattedAmountCommas } from '@/lib/constantFunction';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table';
import Button from '@/components/ui/button/Button';
import Badge from '@/components/ui/badge/Badge';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card/Card';

interface FranchiseOrderItem {
  product_name: string;
  product_image?: string;
  qty: number;
  unit_price: number;
  total_item_price: number;
  variant_details?: {
    attributes?: Array<{ value: string }>;
  };
}

interface FranchiseOrderDetail {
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
  updated_at?: string;
  shipping_address?: {
    address_line1: string;
    address_line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items?: FranchiseOrderItem[];
}

interface OrderDetailApiResponse {
  success?: boolean;
  status?: boolean;
  data?: FranchiseOrderDetail;
  message?: string;
}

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

const FranchiseOrderDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const orderId = (params.orderId as string) || '';

  const [order, setOrder] = useState<FranchiseOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrder = async () => {
    if (!orderId) return;
    setLoading(true);
    setError('');
    try {
      const res = (await serverCallFuction<OrderDetailApiResponse>(
        'GET',
        `api/franchises/me/orders/${orderId}`
      )) as OrderDetailApiResponse;

      if ((res?.success !== false && res?.status !== false) && res?.data) {
        setOrder(res.data);
      } else {
        setError(res?.message || 'Order not found');
      }
    } catch (err) {
      console.error('Error fetching franchise order:', err);
      setError('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin mr-2" />
        <span>Loading order details...</span>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="text-center py-12 space-y-4">
        <h2 className="text-xl font-bold text-destructive">{error || 'Order data reference not found'}</h2>
        <Button onClick={fetchOrder} variant="outline">Try Again</Button>
        <Button onClick={() => router.push('/franchise-orders')} variant="ghost">Back to Orders</Button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b">
        <div className="items-center gap-4 flex">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              Order - #{order.order_id}
            </h1>
            <p className="text-sm text-muted-foreground dark:text-gray-400">
              Placed on {date_formate(order.created_at)}{order.updated_at ? ` • Updated on {date_formate(order.updated_at)}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Franchise: {user?.full_name || user?.username || 'Store'}
          </span>
          <Badge variant="solid" color={getStatusColor(order.order_status)} className="text-sm">
            {order.order_status.toUpperCase()}
          </Badge>
          <Badge variant="solid" color={getStatusColor(order.payment_status)} className="text-sm">
            {order.payment_status.toUpperCase()}
          </Badge>
        </div>
      </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
              <CardDescription>Contact profiles</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Name</label>
                <p className="font-semibold mt-1">{order.customer_name || 'Customer #' + order.customer_id}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Phone</label>
                <p className="font-semibold mt-1">{order.customer_phone || '-'}</p>
              </div>
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>₹{formattedAmountCommas(order.sub_total || 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Tax:</span>
                <span>₹{formattedAmountCommas(order.tax_amount || 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Shipping Charges:</span>
                <span>₹{formattedAmountCommas(order.shipping_charges || 0)}</span>
              </div>
              {order.discount && (
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Discount:</span>
                  <span>-₹{formattedAmountCommas(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total:</span>
                <span>₹{formattedAmountCommas(order.total_amount)}</span>
              </div>
              {order.payment_method && (
                <div className="flex justify-between text-sm text-muted-foreground pt-2 border-t">
                  <span>Payment Method:</span>
                  <span>{order.payment_method}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-muted-foreground pt-2 border-t">
                <span>Payment Status:</span>
                <span>{order.payment_status.toUpperCase()}</span>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          {order.shipping_address && (
            <Card>
              <CardHeader>
                <CardTitle>Shipping Address</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Address Line</label>
                  <p className="font-semibold mt-1">
                    {order.shipping_address.address_line1}{order.shipping_address.address_line2 ? `, ${order.shipping_address.address_line2}` : ''}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">City / State / Pincode</label>
                  <p className="font-semibold mt-1">
                    {order.shipping_address.city}, {order.shipping_address.state} - {order.shipping_address.pincode}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Order Items */}
        <Card>
          <CardHeader>
            <CardTitle>Order Items ({order.items?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {order.items && order.items.length > 0 ? (
              <Table>
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Product</TableCell>
                    <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Qty</TableCell>
                    <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Price</TableCell>
                    <TableCell isHeader className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left">Subtotal</TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {order.items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="px-6 py-4">
                        <div className="flex gap-3 items-center">
                          {item.product_image && (
                            <img
                              src={item.product_image.startsWith('http') ? item.product_image : '/images/user/user-01.jpg'}
                              alt={item.product_name}
                              width={50}
                              height={50}
                              className="rounded object-cover"
                              loading="lazy"
                            />
                          )}
                          <div>
                            <div className="font-bold">{item.product_name}</div>
                            {item.variant_details?.attributes?.length && (
                              <div className="flex gap-2 mt-1">
                                {item.variant_details.attributes.map((attr, idx) => (
                                  <Badge key={idx} color="primary" variant="outline" size="sm">
                                    {attr.value}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 font-bold">{item.qty}</TableCell>
                      <TableCell className="px-6 py-4 font-bold">₹{formattedAmountCommas(item.unit_price)}</TableCell>
                      <TableCell className="px-6 py-4 font-bold">₹{formattedAmountCommas(item.total_item_price)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-muted-foreground text-center py-8">No items found for this order.</p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

export default FranchiseOrderDetailPage;
