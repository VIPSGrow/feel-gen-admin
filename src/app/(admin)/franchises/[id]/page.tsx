"use client";

import React, { useEffect, useState } from "react";
import serverCallFuction, { date_formate } from "@/lib/constantFunction";
import { useRouter, useParams } from "next/navigation";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import Alert from "@/components/ui/alert/Alert";
import { Franchise } from "@/types/franchise";

type FranchisePageProps = {
  params: { id: string };
};

import { use } from "react";
export default function FranchiseViewPage() {
  const params = useParams();
  const idParam = params?.id as string;
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [franchise, setFranchise] = useState<Franchise | null>(null);

  useEffect(() => {
    const id = Number(idParam);
    if (!Number.isInteger(id) || id <= 0) {
      setError("Invalid franchise ID");
      setLoading(false);
      return;
    }

    const fetchFranchise = async () => {
      try {
        setLoading(true);
        const res = await serverCallFuction<{
          success?: boolean;
          status?: boolean;
          message?: string;
          data?: unknown;
        }>("GET", `api/franchises/${id}`);
        if (res?.success !== false && res?.data) {
          setFranchise(res.data as Franchise);
        } else {
          setError(res?.message || "Franchise not found");
        }
      } catch {
        setError("Error fetching franchise");
      } finally {
        setLoading(false);
      }
    };

    fetchFranchise();
  }, [idParam]);

  const handleDeactivate = async () => {
    if (!franchise) return;
    if (!confirm("Are you sure you want to deactivate this franchise?")) return;
    try {
      const res = await serverCallFuction("DELETE", `api/franchises/${franchise.id}`);
      if (res?.success !== false && res?.status !== false) {
        router.push("/franchises");
      } else {
        setError(res?.message || "Deactivation failed");
      }
    } catch {
      setError("Deactivation failed");
    }
  };

  const renderField = (label: string, value: string | number | boolean | null | undefined) => {
    if (value === null || value === undefined || value === "") return null;
    return (
      <div className="p-4 rounded-xl border border-gray-200 dark:border-white/[0.05] bg-white dark:bg-gray-900">
        <p className="text-sm text-gray-500 dark:text-gray-400 uppercase">{label}</p>
        <p className="text-lg font-medium text-gray-900 dark:text-white break-all">
          {typeof value === "boolean" ? (value ? "Yes" : "No") : value}
        </p>
      </div>
    );
  };

  if (loading) return <div className="p-6">Loading franchise...</div>;
  if (error) {
    return (
      <div className="p-6">
        <Alert variant="error" title="Error" message={error} />
        <Button variant="outline" onClick={() => router.push("/franchises")}>
          Back to list
        </Button>
      </div>
    );
  }
  if (!franchise) return <div className="p-6">Franchise not found.</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Franchise Details
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            {franchise.business_name}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => router.push(`/franchises/${franchise.id}/edit`)}
          >
            Edit
          </Button>
          <Button
            variant="error"
            disabled={!franchise.is_active}
            onClick={handleDeactivate}
          >
            {franchise.is_active ? "Deactivate" : "Inactive"}
          </Button>
          <Button variant="outline" onClick={() => router.push("/franchises")}>
            Back
          </Button>
        </div>
      </div>

      {/* Basic Info Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
          Basic Information
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {renderField("Franchise ID", `#${franchise.id}`)}
          {renderField("Username", franchise.username)}
          {renderField("Contact Person", franchise.full_name)}
          {renderField("Email", franchise.email)}
          {renderField("Phone", franchise.phone)}
          {renderField("Gender", franchise.gender)}
          {renderField("Date of Birth", franchise.dob)}
          {renderField("WhatsApp No", franchise.whatsapp_no)}
          {renderField("Address", franchise.address)}
          {renderField("District", franchise.district)}
          {renderField("City", franchise.city)}
          {renderField("State", franchise.state)}
          {renderField("PIN", franchise.pin)}
        </div>
      </section>

      {/* KYC & Identity Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
          KYC & Identity
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {renderField("Aadhaar No", franchise.aadhaar_no)}
          {renderField("PAN No", franchise.pan_no)}
          {renderField("GSTIN", franchise.gstin)}
          {renderField("Profile Picture", franchise.profile_pic)}
          {renderField("KYC Status", franchise.kyc_status ? "Approved" : "Pending")}
        </div>
      </section>

      {/* Bank Details Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
          Bank Details
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {renderField("Bank Name", franchise.bank_name)}
          {renderField("Account Holder", franchise.account_holder_name)}
          {renderField("Account No", franchise.account_no)}
          {renderField("IFSC Code", franchise.ifsc_code)}
          {renderField("Branch", franchise.branch)}
        </div>
      </section>

      {/* Nominee Details Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
          Nominee Details
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {renderField("Nominee Name", franchise.nominee_name)}
          {renderField("Relationship", franchise.nominee_relationship)}
          {renderField("Nominee Age", franchise.nominee_age)}
          {renderField("Nominee Contact", franchise.nominee_contact)}
          {renderField("Nominee Aadhaar", franchise.nominee_aadhaar)}
        </div>
      </section>

      {/* Terms Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
          Terms & Conditions
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {renderField("Agreed to Terms", franchise.agreed_to_terms)}
        </div>
      </section>

      {/* Account Status Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
          Account Status
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {renderField("Account Status", franchise.is_active ? "Active" : "Inactive")}
          {renderField("Joined", franchise.created_at ? date_formate(franchise.created_at) : "—")}
        </div>
      </section>
    </div>
  );
}




