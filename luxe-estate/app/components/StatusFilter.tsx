"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTranslation } from "./LanguageProvider";

export default function StatusFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dictionary } = useTranslation();

  const currentStatus = searchParams.get("status") || "All";

  const handleStatusChange = (status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status && status !== "All") {
      params.set("status", status);
    } else {
      params.delete("status");
    }
    params.delete("page");
    router.push(`/?${params.toString()}`);
  };

  const statusOptions = [
    { id: "All", label: dictionary.statusFilter.all },
    { id: "FOR SALE", label: dictionary.statusFilter.sale },
    { id: "FOR RENT", label: dictionary.statusFilter.rent }
  ];

  return (
    <div className="flex bg-clear-day p-1 rounded-xl border border-nordic-dark/5">
      {statusOptions.map((option) => {
        const isSelected = currentStatus === option.id;
        return (
          <button
            key={option.id}
            onClick={() => handleStatusChange(option.id)}
            className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
              isSelected
                ? "bg-white text-mosque shadow-sm"
                : "text-nordic-muted hover:text-nordic-dark"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
