"use client";

import React, { useCallback, useEffect, useState } from "react";
import serverCallFuction, { date_formate } from "@/lib/constantFunction";
import { ResponsiveTable, Column } from "@/components/tables/ResponsiveTable";
import Badge from "@/components/ui/badge/Badge";
import Avatar from "@/components/ui/avatar/Avatar";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Alert from "@/components/ui/alert/Alert";
import { useRouter } from "next/navigation";
import { Plus, Eye, Pencil, Trash2 } from "lucide-react";
import { Franchise } from "@/types/franchise";

export default function FranchisesPage() {
  const router = useRouter();
  const [franchises, setFranchises] = useState<Franchise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchFranchises = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const query = new URLSearchParams();
      query.set("page", String(page));
      query.set("limit", String(limit));
      const s = searchTerm.trim();
      if (s) query.set("search", s);
      if (statusFilter !== "all") query.set("status", statusFilter);

      const res = (await serverCallFuction(
        "GET",
        `api/franchises?${query.toString()}`,
      )) as unknown as {
        success?: boolean;
        status?: boolean;
        message?: string;
        data?: unknown;
        pagination?: {
          page: number;
          limit: number;
          total: number;
          total_pages: number;
        };
      };

      console.log('[Franchises API Response]', res);

      if (res?.success === false || res?.status === false) {
        console.error('[Franchises API Error]', res?.message);
        setError(res?.message || "Failed to fetch franchises");
        setFranchises([]);
        return;
      }

      const data = Array.isArray(res?.data) ? (res.data as Franchise[]) : [];
      setFranchises(data);
      const pagination = res?.pagination;
      setTotal(pagination?.total ?? data.length);
      setTotalPages(pagination?.total_pages ?? 1);
      if (pagination?.page) setPage(pagination.page);
    } catch (err) {
      console.error('[Franchises API Exception]', err);
      setError("Error fetching franchises");
    } finally {
      setLoading(false);
    }
  }, [page, limit, searchTerm, statusFilter]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter, limit]);

  useEffect(() => {
    fetchFranchises();
  }, [fetchFranchises]);

  const handleDeactivate = async (id: number) => {
    if (
      !confirm(
        "Are you sure you want to deactivate this franchise? Its account will be disabled but history will be retained.",
      )
    ) {
      return;
    }
    try {
      const res = await serverCallFuction("DELETE", `api/franchises/${id}`);
      if (res?.success !== false && res?.status !== false) {
        setFranchises((prev) =>
          prev.map((f) => (f.id === id ? { ...f, is_active: false } : f)),
        );
        setError("");
      } else {
        setError(res?.message || "Deactivation failed");
      }
    } catch {
      setError("Deactivation failed");
    }
  };

  const getStatusColor = (isActive: boolean) => (isActive ? "success" : "error");

  const columns: Column<Franchise>[] = [
    {
      header: "Franchise",
      cell: (f) => (
        <div className="flex items-center gap-3">
          <Avatar src="/images/user/user-01.jpg" size="medium" alt={f.full_name} />
          <div>
            <p className="font-medium text-gray-900 dark:text-white">
              {f.business_name}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {f.full_name}
            </p>
          </div>
        </div>
      ),
    },
    { header: "Username", cell: (f) => f.username },
    { header: "Email", cell: (f) => f.email },
    { header: "Phone", cell: (f) => f.phone },
    { header: "Address", cell: (f) => f.address || "\u2014" },
    {
      header: "Status",
      cell: (f) => (
        <Badge size="sm" color={getStatusColor(f.is_active)}>
          {f.is_active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    { header: "Joined", cell: (f) => (f.created_at ? date_formate(f.created_at) : "\u2014") },
    {
      header: "Actions",
      cell: (f) => (
        <div className="flex items-center gap-2 justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/franchises/${f.id}`)}
            startIcon={<Eye className="w-4 h-4" />}
          >
            View
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/franchises/${f.id}/edit`)}
            startIcon={<Pencil className="w-4 h-4" />}
          >
            Edit
          </Button>
          {f.is_active && (
            <Button
              variant="error"
              size="sm"
              onClick={() => handleDeactivate(f.id)}
              startIcon={<Trash2 className="w-4 h-4" />}
            >
              Deactivate
            </Button>
          )}
        </div>
      ),
    },
  ];

  const curr = page;
  const totalPagesDisplay = totalPages || 1;
  const start = Math.max(1, curr - 2);
  const end = Math.min(totalPagesDisplay, curr + 2);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Franchises
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Manage franchise accounts, status, and details
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 sm:flex-initial w-full sm:w-80">
            <Input
              type="text"
              placeholder="Search by business name, contact, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 dark:bg-gray-800 dark:border-gray-600"
            />
          </div>
          <div className="relative w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | "active" | "inactive")
              }
              className="w-full p-3 border border-gray-300 rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white bg-white appearance-none pr-10"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <Button
            onClick={() => router.push("/franchises/create")}
            startIcon={<Plus className=" h-4" />}
          >
            Add Franchise
          </Button>
        </div>
      </div>

      {error && <Alert variant="error" title="Error" message={error} />}

      <div className="rounded-xl bg-card overflow-hidden">
        {loading ? (
          <div className="px-6 py-6 text-gray-600 dark:text-gray-300">
            Loading franchises...
          </div>
        ) : (
          <ResponsiveTable<Franchise>
            columns={columns}
            data={franchises}
            keyExtractor={(f) => f.id}
            emptyText={
              searchTerm || statusFilter !== "all"
                ? "No franchises found matching search."
                : "No franchises found."
            }
          />
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-6 py-4 border-t border-gray-100 dark:border-white/[0.05]">
        <div className="text-sm text-gray-600 dark:text-gray-300">
          Showing page <span className="font-semibold">{page}</span>{" "}
          {totalPages ? <span> / {totalPages} total pages</span> : null}{" "}
          {total ? <span className="ml-2">({total} total)</span> : null}
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <div className="flex items-center gap-1 px-2">
            {Array.from({ length: end - start + 1 }, (_, i) => start + i).map(
              (i) => (
                <Button
                  key={i}
                  size="sm"
                  variant={i === page ? "primary" : "outline"}
                  onClick={() => setPage(i)}
                  disabled={loading}
                >
                  {i}
                </Button>
              ),
            )}
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={(totalPages ? page >= totalPages : false) || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
