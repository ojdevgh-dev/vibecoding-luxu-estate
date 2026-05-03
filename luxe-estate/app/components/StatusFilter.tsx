"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function StatusFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentStatus = searchParams.get("status") || "All";

  const handleStatusSelect = (status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status && status !== "All") {
      params.set("status", status);
    } else {
      params.delete("status");
    }
    params.delete("page");
    router.push(`/?${params.toString()}`);
  };

  const options = [
    { label: "All", value: "All" },
    { label: "Buy", value: "FOR SALE" },
    { label: "Rent", value: "FOR RENT" },
  ];

  return (
    <div className="hidden md:flex bg-white p-1 rounded-lg">
      {options.map((option) => {
        const isSelected = currentStatus === option.value;
        return (
          <button
            key={option.value}
            onClick={() => handleStatusSelect(option.value)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              isSelected
                ? "bg-nordic-dark text-white shadow-sm"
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
