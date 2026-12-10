"use client";

import React, { useCallback, useEffect, useState } from "react";
import serverCallFuction from "@/lib/constantFunction";
import { ResponsiveTable, Column } from "@/components/tables/ResponsiveTable";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Alert from "@/components/ui/alert/Alert";
import { date_formate } from "@/lib/constantFunction";
import { CommissionSettingHistory } from "@/types/franchise";

export default function FranchiseCommissionSettingsPage() {
  const [settings, setSettings] = useState<{
    commission_percent: number;
    updated_by: number;
    updated_at: string;
  } | null>(null);
  const [history, setHistory] = useState<CommissionSettingHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [commissionPercent, setCommissionPercent] = useState("");

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = (await serverCallFuction(
        "GET",
        "api/franchises/commission-settings",
      )) as unknown as {
        success?: boolean;
        status?: boolean;
        message?: string;
        data?: unknown;
      };

      if (res?.success === false || res?.status === false) {
        setError(res?.message || "Failed to fetch commission settings");
        return;
      }

      const data = res?.data as
        | {
            commission_percent: number;
            updated_by: number;
            updated_at: string;
            history: CommissionSettingHistory[];
          }
        | undefined;
      if (data) {
        setSettings({
          commission_percent: data.commission_percent,
          updated_by: data.updated_by,
          updated_at: data.updated_at,
        });
        setHistory(data.history || []);
      }
    } catch {
      setError("Error fetching commission settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const value = Number(commissionPercent);
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      setError("Commission percent must be a number between 0 and 100");
      return;
    }
    setSaving(true);
    try {
      const res = await serverCallFuction<{
        success?: boolean;
        status?: boolean;
        message?: string;
        data?: unknown;
      }>("PUT", "api/franchises/commission-settings", {
        commission_percent: value,
      });
      if (res?.success !== false && res?.status !== false) {
        setCommissionPercent(String(value));
        await fetchSettings();
      } else {
        setError(res?.message || "Failed to update commission settings");
      }
    } catch {
      setError("Failed to update commission settings");
    } finally {
      setSaving(false);
    }
  };

  const historyColumns: Column<CommissionSettingHistory>[] = [
    {
      header: "Commission %",
      cell: (h) => `${h.commission_percent}%`,
    },
    {
      header: "Updated By",
      cell: (h) => h.updated_by_name || "\u2014",
    },
    {
      header: "Updated At",
      cell: (h) => (h.created_at ? date_formate(h.created_at) : "\u2014"),
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Franchise Commission Settings
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Set the global franchise commission rate applied to franchise sales.
        </p>
      </div>

      {error && <Alert variant="error" title="Error" message={error} />}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl border border-gray-200 dark:border-white/[0.05] bg-white dark:bg-gray-900">
          <h2 className="text-lg font-semibold mb-4">Update Commission Rate</h2>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="commission_percent">Commission Percent</Label>
              <Input
                id="commission_percent"
                name="commission_percent"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={commissionPercent}
                onChange={(e) => setCommissionPercent(e.target.value)}
                required
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Value between 0 and 100
              </p>
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? "Updating..." : "Update Rate"}
            </Button>
          </form>
        </div>

        <div className="p-6 rounded-xl border border-gray-200 dark:border-white/[0.05] bg-white dark:bg-gray-900 flex flex-col">
          <h2 className="text-lg font-semibold mb-4">Current Rate</h2>
          {loading ? (
            <div className="text-gray-600 dark:text-gray-300">Loading...</div>
          ) : settings ? (
            <div className="space-y-3">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {settings.commission_percent}%
                </span>
                <span className="text-gray-500 dark:text-gray-400">of sales</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Updated by user #{settings.updated_by}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Last updated:{settings.updated_at
                  ? date_formate(settings.updated_at)
                  : "\u2014"}
              </p>
            </div>
          ) : (
            <div className="text-gray-500 dark:text-gray-400">
              Commission settings are not initialized.
            </div>
          )}
        </div>
      </div>

      <div className="p-6 rounded-xl border border-gray-200 dark:border-white/[0.05] bg-white dark:bg-gray-900">
        <h2 className="text-lg font-semibold mb-4">Update History</h2>
        <ResponsiveTable<CommissionSettingHistory>
          columns={historyColumns}
          data={history}
          keyExtractor={(h) => `${h.commission_percent}-${h.created_at}`}
          emptyText="No update history available."
        />
      </div>
    </div>
  );
}
