"use client";

import React, { useEffect, useState } from "react";
import serverCallFuction from "@/lib/constantFunction";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Alert from "@/components/ui/alert/Alert";
import { FranchiseCreatePayload } from "@/types/franchise";
import { INDIAN_STATES, getCitiesByState, getStateIdByName, getCityIdByName } from "@/lib/indian-states";

export default function CreateFranchisePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState<FranchiseCreatePayload & { state_id?: number; city_id?: number }>({
    full_name: "",
    business_name: "",
    email: "",
    phone: "",
    password: "",
    gender: "",
    dob: "",
    aadhaar_no: "",
    pan_no: "",
    whatsapp_no: "",
    address: "",
    district: "",
    city_id: undefined,
    state_id: undefined,
    pin: "",
    bank_name: "",
    account_holder_name: "",
    account_no: "",
    ifsc_code: "",
    branch: "",
    nominee_name: "",
    nominee_relationship: "",
    nominee_age: undefined,
    nominee_contact: "",
    nominee_aadhaar: "",
    agreed_to_terms: false,
    gstin: "",
    profile_pic: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (formData.aadhaar_no && !/^\d{12}$/.test(formData.aadhaar_no)) {
      setError("Aadhaar must be 12 digits");
      return;
    }
    if (formData.pan_no && formData.pan_no.length !== 10) {
      setError("PAN must be 10 characters");
      return;
    }
    if (formData.gstin && formData.gstin.length > 20) {
      setError("GSTIN must be at most 20 characters");
      return;
    }
    if (formData.ifsc_code && formData.ifsc_code.length > 15) {
      setError("IFSC must be at most 15 characters");
      return;
    }
    if (formData.nominee_aadhaar && !/^\d{12}$/.test(formData.nominee_aadhaar)) {
      setError("Nominee Aadhaar must be 12 digits");
      return;
    }
    setLoading(true);
    try {
      const res = await serverCallFuction<{
        success?: boolean;
        status?: boolean;
        message?: string;
        data?: unknown;
      }>("POST", "api/franchises", formData);
      if (res?.success !== false && res?.status !== false) {
        router.push("/franchises");
      } else {
        setError(res?.message || "Failed to create franchise");
      }
    } catch {
      setError("Failed to create franchise");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (name: string, value: string | number | boolean | undefined) => {
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "state_id") {
        next.city_id = undefined;
      }
      return next;
    });
  };

  const selectedState = INDIAN_STATES.find(s => s.id === formData.state_id);
  const filteredCities = selectedState ? getCitiesByState(selectedState.name) : [];

  return (
    <div className="p-6 space-y-6 bg-white dark:bg-gray-900 rounded-lg shadow-md">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Create Franchise
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Add a new franchise account
        </p>
      </div>

      {error && <Alert variant="error" title="Error" message={error} />}

      <div className="">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <fieldset className="border rounded-lg p-4 space-y-4">
            <legend className="text-lg font-semibold text-gray-900 dark:text-white">
              Basic Information
            </legend>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name *</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  value={formData.full_name}
                  onChange={(e) => handleChange("full_name", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="business_name">Business Name *</Label>
                <Input
                  id="business_name"
                  name="business_name"
                  value={formData.business_name}
                  onChange={(e) => handleChange("business_name", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password (min 8 chars) *</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={(e) => handleChange("gender", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <Input
                  id="dob"
                  name="dob"
                  type="date"
                  value={formData.dob}
                  onChange={(e) => handleChange("dob", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp_no">WhatsApp No</Label>
                <Input
                  id="whatsapp_no"
                  name="whatsapp_no"
                  value={formData.whatsapp_no}
                  onChange={(e) => handleChange("whatsapp_no", e.target.value)}
                />
              </div>
            </div>
          </fieldset>

          {/* KYC & Identity */}
          <fieldset className="border rounded-lg p-4 space-y-4">
            <legend className="text-lg font-semibold text-gray-900 dark:text-white">
              KYC & Identity
            </legend>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="aadhaar_no">Aadhaar No (12 digits)</Label>
                <Input
                  id="aadhaar_no"
                  name="aadhaar_no"
                  value={formData.aadhaar_no}
                  onChange={(e) => handleChange("aadhaar_no", e.target.value)}
                  maxLength={12}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pan_no">PAN No (10 chars)</Label>
                <Input
                  id="pan_no"
                  name="pan_no"
                  value={formData.pan_no}
                  onChange={(e) => handleChange("pan_no", e.target.value.toUpperCase())}
                  maxLength={10}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="gstin">GSTIN</Label>
              <Input
                id="gstin"
                name="gstin"
                value={formData.gstin}
                onChange={(e) => handleChange("gstin", e.target.value.toUpperCase())}
                maxLength={20}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile_pic">Profile Picture URL</Label>
              <Input
                id="profile_pic"
                name="profile_pic"
                value={formData.profile_pic}
                onChange={(e) => handleChange("profile_pic", e.target.value)}
              />
            </div>
          </fieldset>

          {/* Address */}
          <fieldset className="border rounded-lg p-4 space-y-4">
            <legend className="text-lg font-semibold text-gray-900 dark:text-white">
              Address
            </legend>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={(e) => handleChange("address", e.target.value)}
              />
            </div>
            <div className="grid md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="district">District</Label>
                <Input
                  id="district"
                  name="district"
                  value={formData.district}
                  onChange={(e) => handleChange("district", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <select
                  id="city"
                  name="city_id"
                  value={formData.city_id ?? ""}
                  onChange={(e) => handleChange("city_id", e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                >
                  <option value="">Select City</option>
                  {filteredCities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <select
                  id="state"
                  name="state_id"
                  value={formData.state_id ?? ""}
                  onChange={(e) => handleChange("state_id", e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                >
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="pin">PIN Code</Label>
                <Input
                  id="pin"
                  name="pin"
                  value={formData.pin}
                  onChange={(e) => handleChange("pin", e.target.value)}
                  maxLength={10}
                />
              </div>
            </div>
          </fieldset>

          {/* Bank Details */}
          <fieldset className="border rounded-lg p-4 space-y-4">
            <legend className="text-lg font-semibold text-gray-900 dark:text-white">
              Bank Details
            </legend>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bank_name">Bank Name</Label>
                <Input
                  id="bank_name"
                  name="bank_name"
                  value={formData.bank_name}
                  onChange={(e) => handleChange("bank_name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="account_holder_name">Account Holder Name</Label>
                <Input
                  id="account_holder_name"
                  name="account_holder_name"
                  value={formData.account_holder_name}
                  onChange={(e) => handleChange("account_holder_name", e.target.value)}
                />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="account_no">Account No</Label>
                <Input
                  id="account_no"
                  name="account_no"
                  value={formData.account_no}
                  onChange={(e) => handleChange("account_no", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ifsc_code">IFSC Code</Label>
                <Input
                  id="ifsc_code"
                  name="ifsc_code"
                  value={formData.ifsc_code}
                  onChange={(e) => handleChange("ifsc_code", e.target.value.toUpperCase())}
                  maxLength={15}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="branch">Branch</Label>
              <Input
                id="branch"
                name="branch"
                value={formData.branch}
                onChange={(e) => handleChange("branch", e.target.value)}
              />
            </div>
          </fieldset>

          {/* Nominee Details */}
          <fieldset className="border rounded-lg p-4 space-y-4">
            <legend className="text-lg font-semibold text-gray-900 dark:text-white">
              Nominee Details
            </legend>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nominee_name">Nominee Name</Label>
                <Input
                  id="nominee_name"
                  name="nominee_name"
                  value={formData.nominee_name}
                  onChange={(e) => handleChange("nominee_name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nominee_relationship">Relationship</Label>
                <Input
                  id="nominee_relationship"
                  name="nominee_relationship"
                  value={formData.nominee_relationship}
                  onChange={(e) => handleChange("nominee_relationship", e.target.value)}
                />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nominee_age">Age</Label>
                <Input
                  id="nominee_age"
                  name="nominee_age"
                  type="number"
                  value={formData.nominee_age ?? ""}
                  onChange={(e) => handleChange("nominee_age", e.target.value ? Number(e.target.value) : undefined)}
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nominee_contact">Contact</Label>
                <Input
                  id="nominee_contact"
                  name="nominee_contact"
                  value={formData.nominee_contact}
                  onChange={(e) => handleChange("nominee_contact", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="nominee_aadhaar">Nominee Aadhaar (12 digits)</Label>
              <Input
                id="nominee_aadhaar"
                name="nominee_aadhaar"
                value={formData.nominee_aadhaar}
                onChange={(e) => handleChange("nominee_aadhaar", e.target.value)}
                maxLength={12}
              />
            </div>
          </fieldset>

          {/* Terms */}
          <fieldset className="border rounded-lg p-4 space-y-4">
            <legend className="text-lg font-semibold text-gray-900 dark:text-white">
              Terms & Conditions
            </legend>
            <div className="flex items-center gap-2">
              <input
                id="agreed_to_terms"
                name="agreed_to_terms"
                type="checkbox"
                checked={formData.agreed_to_terms === true}
                onChange={(e) => handleChange("agreed_to_terms", e.target.checked)}
                className="rounded border-gray-300 text-brand-500 focus:ring-brand-500"
              />
              <Label htmlFor="agreed_to_terms" className="ml-0 text-sm font-medium cursor-pointer">
                I agree to the terms and conditions
              </Label>
            </div>
          </fieldset>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={() => router.push("/franchises")}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Franchise"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
