"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslation } from "./LanguageProvider";

export default function FiltersModal() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dictionary } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  // Form State
  const [location, setLocation] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [type, setType] = useState("Any Type");
  const [beds, setBeds] = useState(0);
  const [baths, setBaths] = useState(0);

  // Sync state with URL on open
  useEffect(() => {
    if (isOpen) {
      setLocation(searchParams.get("location") || searchParams.get("q") || "");
      setMinPrice(searchParams.get("minPrice") || "");
      setMaxPrice(searchParams.get("maxPrice") || "");
      setType(searchParams.get("type") || "Any Type");
      setBeds(parseInt(searchParams.get("beds") || "0", 10));
      setBaths(parseInt(searchParams.get("baths") || "0", 10));
    }
  }, [isOpen, searchParams]);

  const handleApply = () => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (location) params.set("q", location);
    else params.delete("q");
    
    if (minPrice) params.set("minPrice", minPrice.replace(/,/g, ""));
    else params.delete("minPrice");
    
    if (maxPrice) params.set("maxPrice", maxPrice.replace(/,/g, ""));
    else params.delete("maxPrice");
    
    if (type && type !== "Any Type" && type !== "All") params.set("type", type);
    else params.delete("type");
    
    if (beds > 0) params.set("beds", beds.toString());
    else params.delete("beds");
    
    if (baths > 0) params.set("baths", baths.toString());
    else params.delete("baths");

    params.delete("page"); // Reset to first page
    
    router.push(`/?${params.toString()}`);
    setIsOpen(false);
  };

  const handleClear = () => {
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setType("Any Type");
    setBeds(0);
    setBaths(0);
    
    const params = new URLSearchParams(searchParams.toString());
    params.delete("q");
    params.delete("minPrice");
    params.delete("maxPrice");
    params.delete("type");
    params.delete("beds");
    params.delete("baths");
    params.delete("page");
    
    router.push(`/?${params.toString()}`);
    setIsOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="whitespace-nowrap flex items-center gap-1 px-4 py-2 rounded-full text-nordic-dark font-medium text-sm hover:bg-black/5 transition-colors"
      >
        <span className="material-icons text-base">tune</span> {dictionary.filters.title}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Modal Overlay */}
          <div
            className="fixed inset-0 bg-nordic-dark/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsOpen(false)}
          ></div>

          {/* Main Modal Container */}
          <main className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <header className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-30">
              <h1 className="text-2xl font-semibold tracking-tight text-nordic-dark">
                {dictionary.filters.title}
              </h1>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors text-nordic-muted"
              >
                <span className="material-icons">close</span>
              </button>
            </header>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto hide-scroll p-8 space-y-10">
              {/* Section 1: Location */}
              <section>
                <label className="block text-xs font-semibold text-nordic-muted uppercase tracking-wider mb-3">
                  {dictionary.filters.locationLabel}
                </label>
                <div className="relative group">
                  <span className="material-icons absolute left-4 top-3.5 text-nordic-muted/60 group-focus-within:text-mosque transition-colors">
                    location_on
                  </span>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-clear-day border-0 rounded-lg text-nordic-dark placeholder-nordic-muted focus:ring-2 focus:ring-mosque focus:bg-white transition-all shadow-sm outline-none"
                    placeholder={dictionary.filters.locationPlaceholder}
                    type="text"
                  />
                </div>
              </section>

              {/* Section 2: Price Range */}
              <section>
                <div className="flex justify-between items-end mb-4">
                  <label className="block text-xs font-semibold text-nordic-muted uppercase tracking-wider">
                    {dictionary.filters.priceRange}
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-clear-day p-3 rounded-lg border border-transparent focus-within:border-mosque/30 transition-colors">
                    <label className="block text-[10px] text-nordic-muted uppercase font-medium mb-1">
                      {dictionary.filters.minPrice}
                    </label>
                    <div className="flex items-center">
                      <span className="text-nordic-muted/60 mr-1">$</span>
                      <input
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        className="w-full bg-transparent border-0 p-0 text-nordic-dark font-medium focus:ring-0 text-sm outline-none"
                        type="text"
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <div className="bg-clear-day p-3 rounded-lg border border-transparent focus-within:border-mosque/30 transition-colors">
                    <label className="block text-[10px] text-nordic-muted uppercase font-medium mb-1">
                      {dictionary.filters.maxPrice}
                    </label>
                    <div className="flex items-center">
                      <span className="text-nordic-muted/60 mr-1">$</span>
                      <input
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="w-full bg-transparent border-0 p-0 text-nordic-dark font-medium focus:ring-0 text-sm outline-none"
                        type="text"
                        placeholder={dictionary.filters.any}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 3: Property Details */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Property Type */}
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-nordic-muted uppercase tracking-wider">
                    {dictionary.filters.propertyType}
                  </label>
                  <div className="relative">
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className="w-full bg-clear-day border-0 rounded-lg py-3 pl-4 pr-10 text-nordic-dark appearance-none focus:ring-2 focus:ring-mosque cursor-pointer outline-none"
                    >
                      <option value="Any Type">{dictionary.filters.anyType}</option>
                      <option value="House">{dictionary.common.house}</option>
                      <option value="Apartment">{dictionary.common.apartment}</option>
                      <option value="Condo">{dictionary.common.condo}</option>
                      <option value="Townhouse">{dictionary.common.townhouse}</option>
                      <option value="Villa">{dictionary.common.villa}</option>
                      <option value="Penthouse">{dictionary.common.penthouse}</option>
                    </select>
                    <span className="material-icons absolute right-3 top-3 text-nordic-muted/60 pointer-events-none">
                      expand_more
                    </span>
                  </div>
                </div>

                {/* Rooms */}
                <div className="space-y-4">
                  {/* Beds */}
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-nordic-dark">
                      {dictionary.filters.bedrooms}
                    </span>
                    <div className="flex items-center space-x-3 bg-clear-day rounded-full p-1">
                      <button 
                        onClick={() => setBeds(Math.max(0, beds - 1))}
                        className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-nordic-muted hover:text-mosque disabled:opacity-50 transition-colors"
                      >
                        <span className="material-icons text-base">remove</span>
                      </button>
                      <span className="text-sm font-semibold w-4 text-center">
                        {beds > 0 ? `${beds}+` : dictionary.filters.any}
                      </span>
                      <button 
                        onClick={() => setBeds(beds + 1)}
                        className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-mosque hover:bg-mosque hover:text-white transition-colors"
                      >
                        <span className="material-icons text-base">add</span>
                      </button>
                    </div>
                  </div>

                  {/* Baths */}
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-nordic-dark">
                      {dictionary.filters.bathrooms}
                    </span>
                    <div className="flex items-center space-x-3 bg-clear-day rounded-full p-1">
                      <button 
                        onClick={() => setBaths(Math.max(0, baths - 1))}
                        className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-nordic-muted hover:text-mosque transition-colors"
                      >
                        <span className="material-icons text-base">remove</span>
                      </button>
                      <span className="text-sm font-semibold w-4 text-center">
                        {baths > 0 ? `${baths}+` : dictionary.filters.any}
                      </span>
                      <button 
                        onClick={() => setBaths(baths + 1)}
                        className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-mosque hover:bg-mosque hover:text-white transition-colors"
                      >
                        <span className="material-icons text-base">add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 4: Amenities (UI Only) */}
              <section>
                <label className="block text-xs font-semibold text-nordic-muted uppercase tracking-wider mb-4">
                  {dictionary.filters.amenities}
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <label className="cursor-pointer group relative">
                    <input className="peer sr-only" type="checkbox" />
                    <div className="h-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-nordic-muted text-sm flex items-center justify-center gap-2 transition-all hover:border-gray-300 peer-checked:border-mosque peer-checked:bg-mosque/5 peer-checked:text-mosque">
                      <span className="material-icons text-lg text-nordic-muted/60 group-hover:text-nordic-muted peer-checked:text-mosque">pool</span>
                      {dictionary.propertyDetails.amenityPool}
                    </div>
                  </label>
                  <label className="cursor-pointer group">
                    <input className="peer sr-only" type="checkbox" />
                    <div className="h-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-nordic-muted text-sm flex items-center justify-center gap-2 transition-all hover:border-gray-300 peer-checked:border-mosque peer-checked:bg-mosque/5 peer-checked:text-mosque">
                      <span className="material-icons text-lg text-nordic-muted/60 group-hover:text-nordic-muted peer-checked:text-mosque">fitness_center</span>
                      {dictionary.common.gym}
                    </div>
                  </label>
                  <label className="cursor-pointer group">
                    <input className="peer sr-only" type="checkbox" />
                    <div className="h-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-nordic-muted text-sm flex items-center justify-center gap-2 transition-all hover:border-gray-300 peer-checked:border-mosque peer-checked:bg-mosque/5 peer-checked:text-mosque">
                      <span className="material-icons text-lg text-nordic-muted/60 group-hover:text-nordic-muted peer-checked:text-mosque">local_parking</span>
                      {dictionary.common.parking}
                    </div>
                  </label>
                  <label className="cursor-pointer group">
                    <input className="peer sr-only" type="checkbox" />
                    <div className="h-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-nordic-muted text-sm flex items-center justify-center gap-2 transition-all hover:border-gray-300 peer-checked:border-mosque peer-checked:bg-mosque/5 peer-checked:text-mosque">
                      <span className="material-icons text-lg text-nordic-muted/60 group-hover:text-nordic-muted peer-checked:text-mosque">ac_unit</span>
                      {dictionary.common.ac}
                    </div>
                  </label>
                  <label className="cursor-pointer group">
                    <input className="peer sr-only" type="checkbox" />
                    <div className="h-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-nordic-muted text-sm flex items-center justify-center gap-2 transition-all hover:border-gray-300 peer-checked:border-mosque peer-checked:bg-mosque/5 peer-checked:text-mosque">
                      <span className="material-icons text-lg text-nordic-muted/60 group-hover:text-nordic-muted peer-checked:text-mosque">wifi</span>
                      {dictionary.common.wifi}
                    </div>
                  </label>
                  <label className="cursor-pointer group">
                    <input className="peer sr-only" type="checkbox" />
                    <div className="h-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-nordic-muted text-sm flex items-center justify-center gap-2 transition-all hover:border-gray-300 peer-checked:border-mosque peer-checked:bg-mosque/5 peer-checked:text-mosque">
                      <span className="material-icons text-lg text-nordic-muted/60 group-hover:text-nordic-muted peer-checked:text-mosque">deck</span>
                      {dictionary.common.patio}
                    </div>
                  </label>
                </div>
              </section>
            </div>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-100 px-8 py-6 sticky bottom-0 z-30 flex items-center justify-between">
              <button 
                onClick={handleClear}
                className="text-sm font-medium text-nordic-muted hover:text-nordic-dark transition-colors underline decoration-gray-300 underline-offset-4"
              >
                {dictionary.filters.clearAll}
              </button>
              <button
                onClick={handleApply}
                className="bg-mosque hover:bg-mosque/90 text-white px-8 py-3 rounded-lg font-medium shadow-lg shadow-mosque/30 transition-all hover:shadow-mosque/40 flex items-center gap-2 transform active:scale-95"
              >
                {dictionary.filters.apply}
                <span className="material-icons text-sm">arrow_forward</span>
              </button>
            </footer>
          </main>
        </div>
      )}
    </>
  );
}
