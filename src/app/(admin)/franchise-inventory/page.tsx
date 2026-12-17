"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import serverCallFuction, { date_formate } from "@/lib/constantFunction";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import Badge from "@/components/ui/badge/Badge";
import Image from "next/image";
import { Loader2, Package } from "lucide-react";
import { InventoryItem, InventoryResponse } from "@/types/inventory";

const FranchiseInventoryPage = () => {
  const { user } = useAuth();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 1,
  });

  const fetchInventory = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");
    try {
      const response = (await serverCallFuction(
        "GET",
        `api/inventory/my?page=${page}&limit=20`
      )) as InventoryResponse;

      if (response.success && response.data) {
        setInventory(response.data);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      } else {
        setError(response.message || "Failed to fetch inventory");
      }
    } catch (err: unknown) {
      setError((err as Error).message || "Failed to fetch inventory");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getVariantLabel = (item: InventoryItem) => {
    if (!item.variant) return "-";
    const attrs = item.variant.attr_combinations
      .map((a) => a.value)
      .join(", ");
    return attrs || "-";
  };

  const getStockBadgeColor = (quantity: number) => {
    if (quantity === 0) return "error";
    if (quantity <= 20) return "warning";
    return "success";
  };

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) return "Out of Stock";
    if (quantity <= 20) return "Low Stock";
    return "In Stock";
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            My Inventory
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            View your current franchise stock levels
          </p>
        </div>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Package className="w-6 h-6 text-brand-500" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              My Inventory
            </h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400">
            Manage and view your franchise stock levels — auto-updated with
            every POS order
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="solid" color="primary" size="sm">
            Franchise: {user?.full_name || user?.username || "Store"}
          </Badge>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg dark:bg-red-900/20 dark:border-red-800 dark:text-red-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Products</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {inventory.length}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Package className="w-5 h-5" />
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">In Stock</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {inventory.filter((i) => i.quantity > 20).length}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Package className="w-5 h-5" />
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Low / Out of Stock</p>
              <p className="text-2xl font-bold text-error-600 dark:text-error-400">
                {inventory.filter((i) => i.quantity <= 20).length}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-error-50 dark:bg-error-900/20 flex items-center justify-center text-error-600 dark:text-error-400">
              <Package className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell
                    isHeader
                    className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left"
                  >
                    Product
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left"
                  >
                    Variant
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left"
                  >
                    SKU
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left"
                  >
                    Quantity
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left"
                  >
                    Status
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-6 py-4 font-semibold text-gray-100 dark:text-white text-left"
                  >
                    Last Updated
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {inventory.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
                    >
                      No inventory items found. Your stock will appear here once
                      products are added through POS orders.
                    </TableCell>
                  </TableRow>
                ) : (
                  inventory.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 shrink-0">
                            {item.product.f_image ? (
                              <Image
                                width={48}
                                height={48}
                                src={item.product.f_image}
                                alt={item.product.name}
                                className="w-full h-full object-cover"
                                unoptimized
                              />
                            ) : (
                              <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-400 text-xs">
                                No Img
                              </div>
                            )}
                          </div>
                          <div>
                            <span className="block font-medium text-gray-900 dark:text-white">
                              {item.product.name}
                            </span>
                            <span className="block text-sm text-gray-500 dark:text-gray-400">
                              ₹{item.product.base_price}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-gray-600 dark:text-gray-300">
                        {getVariantLabel(item)}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-gray-600 dark:text-gray-300 font-mono text-sm">
                        {item.variant?.sku?.trim() || "-"}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <Badge
                          color={getStockBadgeColor(item.quantity)}
                          variant="solid"
                          size="sm"
                        >
                          {item.quantity}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <Badge
                          color={getStockBadgeColor(item.quantity)}
                          variant="light"
                          size="sm"
                        >
                          {getStockStatus(item.quantity)}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-gray-600 dark:text-gray-300 text-sm">
                        {formatDate(item.updated_at)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {inventory.length > 0 && (
        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <span>
            Showing {inventory.length} of {pagination.total} items
          </span>
          <span>
            Page {pagination.page} of {pagination.pages}
          </span>
        </div>
      )}
    </div>
  );
};

export default FranchiseInventoryPage;