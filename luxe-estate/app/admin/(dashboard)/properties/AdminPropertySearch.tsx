"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";

export default function AdminPropertySearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  
  const [searchTerm, setSearchTerm] = useState(initialSearch);

  // Debounce the search input
  useEffect(() => {
    const timer = setTimeout(() => {
      const currentSearch = searchParams.get("search") || "";
      
      // Prevent infinite loop if the search term hasn't actually changed from what's in the URL
      if (searchTerm === currentSearch) return;

      const params = new URLSearchParams(searchParams.toString());
      if (searchTerm.trim() !== "") {
        params.set("search", searchTerm);
        params.set("page", "1"); // Reset to page 1 on new search
      } else {
        params.delete("search");
      }
      router.push(`/admin/properties?${params.toString()}`);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchTerm, router, searchParams]);

  return (
    <div className="relative group w-full md:w-80">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <span className="material-icons text-nordic-dark/40 group-focus-within:text-mosque text-xl">search</span>
      </div>
      <input 
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="block w-full pl-10 pr-3 py-2.5 border-none rounded-lg bg-white text-nordic-dark shadow-soft placeholder:text-nordic-dark/30 focus:ring-2 focus:ring-mosque focus:bg-white transition-all text-sm outline-none" 
        placeholder="Search properties by title..." 
        type="text" 
      />
    </div>
  );
}
