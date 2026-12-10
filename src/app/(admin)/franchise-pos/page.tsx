"use client";
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import serverCallFuction, { formattedAmountCommas } from '@/lib/constantFunction';
import Button from '@/components/ui/button/Button';
import Input from '@/components/form/input/InputField';
import Badge from '@/components/ui/badge/Badge';
import Alert from '@/components/ui/alert/Alert';
import { Plus, Trash2, Loader2, CreditCard, Truck, User, Wallet, Search, Tag, X, MapPin } from 'lucide-react';
import { Address } from '@/types/address';

interface PosItem {
  product_id: number | '';
  variant_id: number | '';
  quantity: number;
}

interface ProductOption {
  id: number;
  name: string;
  base_price: number;
  discounted_price: number;
}

interface VariantOption {
  id: number;
  sku: string;
  price: number;
  bv_point: number;
}

interface ShippingAddress {
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  pincode: string;
  landmark: string;
}

interface CustomerDetail {
  id: number;
  name: string;
  referral_code: string;
  phone?: string;
}

const FranchisePosPage = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<PosItem[]>([{ product_id: '', variant_id: '', quantity: 1 }]);
  const [customerReferral, setCustomerReferral] = useState('');
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [customerLoading, setCustomerLoading] = useState(false);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [itemVariants, setItemVariants] = useState<Record<number, VariantOption[]>>({});
  const [itemVariantLoading, setItemVariantLoading] = useState<Record<number, boolean>>({});
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    full_name: '', phone: '', address_line1: '', address_line2: '',
    city: '', state: '', pincode: '', landmark: ''
  });
  const [customerAddresses, setCustomerAddresses] = useState<Address[]>([]);
  const [loadingCustomerAddresses, setLoadingCustomerAddresses] = useState(false);
  const [selectedCustomerAddressId, setSelectedCustomerAddressId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentStatus, setPaymentStatus] = useState('paid');
  const [shippingCharges, setShippingCharges] = useState('0');
  const [discount, setDiscount] = useState('0');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [subTotal, setSubTotal] = useState(0);

  useEffect(() => {
    let calculated = 0;
    items.forEach(item => {
      const product = products.find(p => p.id === Number(item.product_id));
      if (product) {
        const price = product.discounted_price > 0 ? product.discounted_price : product.base_price;
        calculated += price * item.quantity;
      }
    });
    setSubTotal(calculated);
  }, [items, products]);

  const fetchProducts = async () => {
    try {
      const res: any = await serverCallFuction('GET', 'api/products/products?status=active');
      if (res?.data && Array.isArray(res.data)) {
        setProducts(res.data.map((p: any) => ({
          id: p.id,
          name: p.name,
          base_price: p.base_price,
          discounted_price: p.discounted_price,
        })));
      } else if (Array.isArray(res)) {
        setProducts(res.map((p: any) => ({
          id: p.id,
          name: p.name,
          base_price: p.base_price,
          discounted_price: p.discounted_price,
        })));
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchVariants = async (itemIndex: number, productId: string) => {
    if (!productId) return;
    setItemVariantLoading(prev => ({ ...prev, [itemIndex]: true }));
    try {
      const res: any = await serverCallFuction('GET', `api/products/${productId}`);
      const product = res?.data || res;
      const variants = product?.variants || product?.pro_variants || [];
      setItemVariants(prev => ({ ...prev, [itemIndex]: variants.map((v: any) => ({
        id: v.id,
        sku: v.sku,
        price: v.price,
        bv_point: v.bv_point,
      })) }));
    } catch (err) {
      console.error('Failed to fetch variants:', err);
      setItemVariants(prev => ({ ...prev, [itemIndex]: [] }));
    } finally {
      setItemVariantLoading(prev => ({ ...prev, [itemIndex]: false }));
    }
  };

  const fetchCustomer = async () => {
    const code = customerReferral.trim();
    if (!code) {
      setCustomer(null);
      return;
    }
    setCustomerLoading(true);
    try {
      const res: any = await serverCallFuction('GET', `api/users/profile-by-referral?referral_code=${encodeURIComponent(code)}`);
      // Response shape: { status: true, user: { id, name, referral_code, binary_path }, position }
      const userData = res?.user || res?.data || res;
      if (res?.status === false) {
        setCustomer(null);
        setCustomerAddresses([]);
        setSelectedCustomerAddressId('');
      } else if (userData && userData.id) {
        setCustomer({
          id: userData.id,
          name: userData.name || userData.full_name || '-',
          referral_code: userData.referral_code || code,
          phone: userData.phone || '-',
        });
        setShippingAddress(prev => ({
          ...prev,
          full_name: userData.name || userData.full_name || '',
          phone: userData.phone || '',
        }));
        // Fetch customer addresses
        fetchCustomerAddresses(userData.id);
      } else {
        setCustomer(null);
        setCustomerAddresses([]);
        setSelectedCustomerAddressId('');
      }
    } catch (err: any) {
      setCustomer(null);
      setCustomerAddresses([]);
      setSelectedCustomerAddressId('');
    } finally {
      setCustomerLoading(false);
    }
  };

  const fetchCustomerAddresses = async (customerId: number | string) => {
    setLoadingCustomerAddresses(true);
    setCustomerAddresses([]);
    setSelectedCustomerAddressId('');
    try {
      const res: any = await serverCallFuction('GET', `api/franchise/customer-addresses/${customerId}`);
      if (res?.success && Array.isArray(res.data)) {
        setCustomerAddresses(res.data);
        const defaultAddr = res.data.find((a: Address) => a.is_default) || res.data[0];
        if (defaultAddr) {
          setSelectedCustomerAddressId(defaultAddr.id);
          setShippingAddress({
            full_name: defaultAddr.full_name,
            phone: defaultAddr.phone,
            address_line1: defaultAddr.address_line1,
            address_line2: defaultAddr.address_line2 || '',
            city: defaultAddr.city,
            state: defaultAddr.state,
            pincode: defaultAddr.pincode,
            landmark: defaultAddr.landmark || '',
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch customer addresses:', err);
    } finally {
      setLoadingCustomerAddresses(false);
    }
  };

  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      setCouponError('Enter a coupon code');
      return;
    }
    const totalAmount = subTotal + (parseFloat(shippingCharges) || 0);
    if (totalAmount <= 0) {
      setCouponError('Add items first to apply a coupon');
      return;
    }
    setCouponLoading(true);
    setCouponError('');
    try {
      const res: any = await serverCallFuction('POST', 'api/coupons/validate', {
        code,
        total_amount: totalAmount,
        user_id: customer?.id,
        phone: shippingAddress.phone || customer?.phone || undefined,
        products: items.map(i => parseInt(i.product_id as any)).filter(Boolean),
      });
      if (res?.success === false || res?.status === false || !res?.data) {
        setCouponError(res?.message || 'Invalid coupon');
        setAppliedCoupon(null);
        return;
      }
      setAppliedCoupon({
        code: res.data.code || code,
        discountAmount: parseFloat(res.data.discount_amount) || 0,
      });
    } catch (err: any) {
      setCouponError(err?.message || 'Failed to validate coupon');
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
  };

  const handleCustomerAddressSelect = (address: Address) => {
    setSelectedCustomerAddressId(address.id);
    setShippingAddress({
      full_name: address.full_name,
      phone: address.phone,
      address_line1: address.address_line1,
      address_line2: address.address_line2 || '',
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      landmark: address.landmark || '',
    });
  };

  const addItem = () => {
    setItems([...items, { product_id: '', variant_id: '', quantity: 1 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof PosItem, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    if (field === 'product_id') {
      newItems[index].variant_id = '';
      const pid = String(value);
      if (pid && !itemVariants[index]) {
        fetchVariants(index, pid);
      }
    }
    setItems(newItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const validItems = items.filter(item => item.product_id && item.quantity > 0);
      if (validItems.length === 0) {
        throw new Error('At least one valid item is required');
      }
      if (!customer) {
        throw new Error('Please enter a valid customer referral code and fetch details');
      }

      const payload = {
        customerId: customer.id,
        items: validItems.map(item => ({
          product_id: parseInt(item.product_id as any),
          variant_id: item.variant_id ? parseInt(item.variant_id as any) : undefined,
          quantity: item.quantity,
        })),
        shipping_address: shippingAddress,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        shipping_charges: parseFloat(shippingCharges) || 0,
        discount: parseFloat(discount) || 0,
        coupon_code: appliedCoupon?.code || undefined,
      };

      const res = await serverCallFuction('POST', 'api/franchises/pos/orders', payload);

      if (res?.success === false || res?.status === false) {
        throw new Error(res?.message || 'Failed to create order');
      }

      setSuccess('POS order created successfully!');
      setItems([{ product_id: '', variant_id: '', quantity: 1 }]);
      setCustomerReferral('');
      setCustomer(null);
      setCustomerAddresses([]);
      setSelectedCustomerAddressId('');
      setShippingAddress({ full_name: '', phone: '', address_line1: '', address_line2: '', city: '', state: '', pincode: '', landmark: '' });
      setShippingCharges('0');
      setDiscount('0');
      setCouponCode('');
      setAppliedCoupon(null);
      setCouponError('');
      setSubTotal(0);
      setItemVariants({});
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">POS Order</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Create a point-of-sale order for a customer as a franchise store.
          </p>
        </div>
        <div className="flex gap-2">
          <Badge  className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Franchise: {user?.full_name || user?.username || 'Store'}
          </Badge>
        </div>
      </div>

      {error && <Alert variant="error" title="Error" message={error} />}
      {success && <Alert variant="success" title="Success" message={success} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Order Form */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border bg-white p-6 dark:bg-gray-800 dark:border-gray-700">
            <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Order Details</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-2">
                  <div className="flex items-center gap-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-0">Customer Referral Code</label>
                    {customerLoading && (
                      <button type="button" disabled className="p-1">
                        <Loader2 className="w-3 h-3 animate-spin" />
                      </button>
                    )}
                  </div>
                  <Input
                    type="text"
                    placeholder="e.g. FS26100001"
                    value={customerReferral}
                    onChange={(e) => setCustomerReferral(e.target.value)}
                    className="w-full dark:bg-gray-700"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={fetchCustomer}
                    disabled={!customerReferral.trim() || customerLoading}
                  >
                    {customerLoading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Search className="w-3 h-3" />}
                    Fetch Customer
                  </Button>
                  {customer && (
                    <div className="mt-2 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-500/30">
                      <p className="text-sm font-medium text-green-900 dark:text-green-100 mb-1">
                        <User className="w-3 h-3 mr-1" /> Customer Found
                      </p>
                      <p className="text-xs text-green-700 dark:text-green-300">
                        <strong>Name:</strong> {customer.name}
                      </p>
                      <p className="text-xs text-green-700 dark:text-green-300">
                        <strong>Referral:</strong> {customer.referral_code}
                      </p>
                      <p className="text-xs text-green-700 dark:text-green-300">
                        <strong>Phone:</strong> {customer.phone}
                      </p>
                      <p className="text-xs text-green-700 dark:text-green-300">
                        <strong>Customer ID:</strong> #{customer.id}
                      </p>
                    </div>
                  )}
                  {!customer && customerReferral.trim() && !customerLoading && (
                    <div className="mt-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30">
                      <p className="text-xs text-red-700 dark:text-red-300">Customer not found for this referral code.</p>
                    </div>
                  )}
                </div>
              </div>

              <h3 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <User className="w-4 h-4" /> Items
              </h3>
              <div className="space-y-3">
                {items.map((item, index) => (
                  <div key={index} className="flex flex-col md:flex-row gap-3 p-3 border rounded-lg bg-gray-50 dark:bg-gray-700/50">
                    <div className="flex-1 min-w-0">
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Product</label>
                      <select
                        value={item.product_id === '' ? '' : String(item.product_id)}
                        onChange={(e) => updateItem(index, 'product_id', e.target.value)}
                        className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">Select Product</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} - ₹{formattedAmountCommas(p.discounted_price > 0 ? p.discounted_price : p.base_price)}
                          </option>
                        ))}
                      </select>
                    </div>
                      <div className="flex-1 min-w-0">
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Variant</label>
                        <select
                          value={item.variant_id === '' ? '' : String(item.variant_id)}
                          onChange={(e) => updateItem(index, 'variant_id', e.target.value)}
                          className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:text-white"
                          disabled={!item.product_id || itemVariantLoading[index]}
                        >
                          <option value="">Default Variant</option>
                          {(itemVariants[index] || []).map(v => (
                            <option key={v.id} value={v.id}>
                              {v.sku} - ₹{formattedAmountCommas(v.price)}
                            </option>
                          ))}
                          {itemVariantLoading[index] && (
                            <option disabled>
                              Loading variants...
                            </option>
                          )}
                        </select>
                        {itemVariantLoading[index] && (
                          <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            Loading variants...
                          </div>
                        )}
                      </div>
                    <div className="w-full md:w-20">
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Qty</label>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full dark:bg-gray-700"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="p-2 text-error hover:bg-error/10 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addItem}
                  className="flex items-center gap-2 text-primary hover:bg-primary/10 px-3 py-2 rounded-lg border border-dashed"
                >
                  <Plus className="w-4 h-4" /> Add Item
                </button>
              </div>

              <h3 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <Truck className="w-4 h-4" /> Shipping Address
              </h3>
              {customerAddresses.length > 0 && (
                <div className="mb-4 p-3 rounded-lg border bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-blue-900 dark:text-blue-100 flex items-center gap-2">
                      <MapPin className="w-4 h-4" /> Select Customer Address
                    </label>
                    {loadingCustomerAddresses && (
                      <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                    )}
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {customerAddresses.map((address) => {
                      const isSelected = selectedCustomerAddressId === address.id;
                      return (
                        <div
                          key={address.id}
                          onClick={() => handleCustomerAddressSelect(address)}
                          className={`flex items-start p-3 border-2 rounded-lg cursor-pointer transition-all ${
                            isSelected
                              ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 shadow-sm ring-1 ring-brand-500'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800/50'
                          }`}
                        >
                          <div className="mt-1 mr-3">
                            <input
                              type="radio"
                              name="customerAddress"
                              checked={isSelected}
                              onChange={() => handleCustomerAddressSelect(address)}
                              className="h-4 w-4 text-brand-600 border-gray-300 focus:ring-brand-500"
                            />
                          </div>
                          <div className="flex-1 min-w-0 cursor-pointer">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-gray-900 dark:text-white">{address.full_name}</span>
                              {address.is_default && (
                                <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200 text-xs rounded-full">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                              {address.address_line1}
                              {address.address_line2 && ', ' + address.address_line2}
                            </p>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                              {[address.district, address.city, address.state].filter(Boolean).join(', ')} - {address.pincode}
                            </p>
                            <p className="text-xs text-brand-600 dark:text-brand-400 mt-1 font-medium">📞 {address.phone}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-blue-700 dark:text-blue-300 mt-2">
                    Select an address to auto-fill shipping details. You can still edit the fields below.
                  </p>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Full Name</label>
                  <Input
                    placeholder="Customer full name"
                    value={shippingAddress.full_name}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, full_name: e.target.value })}
                    className="w-full dark:bg-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Phone</label>
                  <Input
                    type="tel"
                    placeholder="Customer phone"
                    value={shippingAddress.phone}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                    className="w-full dark:bg-gray-700"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Address Line 1</label>
                  <Input
                    placeholder="Street address"
                    value={shippingAddress.address_line1}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, address_line1: e.target.value })}
                    className="w-full dark:bg-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Address Line 2</label>
                  <Input
                    placeholder="Apartment, suite, etc."
                    value={shippingAddress.address_line2}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, address_line2: e.target.value })}
                    className="w-full dark:bg-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">City</label>
                  <Input
                    placeholder="City"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    className="w-full dark:bg-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">State</label>
                  <Input
                    placeholder="State"
                    value={shippingAddress.state}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                    className="w-full dark:bg-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Pincode</label>
                  <Input
                    type="text"
                    placeholder="Pincode"
                    value={shippingAddress.pincode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, pincode: e.target.value })}
                    className="w-full dark:bg-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Landmark</label>
                  <Input
                    placeholder="Landmark (optional)"
                    value={shippingAddress.landmark}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, landmark: e.target.value })}
                    className="w-full dark:bg-gray-700"
                  />
                </div>
              </div>

              <h3 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <Wallet className="w-4 h-4" /> Payment
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:text-white"
                  >
                    <option value="cash">Cash</option>
                    <option value="upi">UPI</option>
                    <option value="card">Card</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Payment Status</label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value)}
                    className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:text-white"
                  >
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="unpaid">Unpaid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Shipping Charges</label>
                  <Input
                    type="number"
                    value={shippingCharges}
                    onChange={(e) => setShippingCharges(e.target.value)}
                    className="w-full dark:bg-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Discount</label>
                  <Input
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-full dark:bg-gray-700"
                  />
                </div>
              </div>

              {/* Coupon */}
              <div className="mt-4 p-3 border rounded-lg bg-gray-50 dark:bg-gray-700/50">
                <h4 className="text-xs font-semibold mb-2 text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <Tag className="w-4 h-4" /> Discount Coupon
                </h4>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-2 rounded bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-500/30">
                    <div className="text-sm text-green-900 dark:text-green-100">
                      <strong>{appliedCoupon.code}</strong> applied —{' '}
                      <span className="font-bold">- ₹{formattedAmountCommas(appliedCoupon.discountAmount)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="p-1 text-red-500 hover:bg-red-100 rounded"
                      aria-label="Remove coupon"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="w-full dark:bg-gray-700"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      onClick={applyCoupon}
                      disabled={couponLoading || !couponCode.trim()}
                    >
                      {couponLoading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
                      Apply
                    </Button>
                  </div>
                )}
                {couponError && (
                  <p className="text-xs text-red-500 mt-1">{couponError}</p>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full py-3"
                disabled={loading || !customer}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Create POS Order
                  </>
                )}
              </Button>
              {!customer && (
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
                  Please enter and verify customer referral code before placing order.
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border bg-white p-6 dark:bg-gray-800 dark:border-gray-700 sticky top-6">
            <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Order Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Subtotal</span>
                <span>₹{formattedAmountCommas(subTotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Shipping</span>
                <span>₹{formattedAmountCommas(parseFloat(shippingCharges) || 0)}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Discount</span>
                <span>- ₹{formattedAmountCommas(parseFloat(discount) || 0)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-green-600 dark:text-green-400 font-medium">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>- ₹{formattedAmountCommas(appliedCoupon.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t pt-3 font-bold text-gray-900 dark:text-white">
                <span>Total</span>
                <span>₹{formattedAmountCommas(Math.max(0, subTotal + (parseFloat(shippingCharges) || 0) - (parseFloat(discount) || 0) - (appliedCoupon?.discountAmount || 0)))}</span>
              </div>
            </div>
            <div className="mt-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-500/30">
              <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">Franchise POS Rules</h3>
              <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1 list-disc list-inside">
                <li>Buyer = Customer referral code (e.g. FS26100001); Seller = your franchise account.</li>
                <li>Commission base = product subtotal after discount.</li>
                <li>Stock deducted from your franchise inventory.</li>
                <li>Customer MLM commissions run separately.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FranchisePosPage;
