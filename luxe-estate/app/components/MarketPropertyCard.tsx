"use client";

import type { Property } from "../../lib/supabase/types";
import Link from "next/link";
import { useTranslation } from "./LanguageProvider";

export default function MarketPropertyCard({ property }: { property: Property }) {
  const { dictionary } = useTranslation();

  return (
    <Link href={`/properties/${property.slug}`} className="bg-white rounded-xl overflow-hidden shadow-card hover:shadow-soft transition-all duration-300 group cursor-pointer h-full flex flex-col block">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          src={property.image_url}
        />
        <button className="absolute top-3 right-3 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center hover:bg-mosque hover:text-white transition-colors text-nordic-dark shadow-sm">
          <span className="material-icons text-lg">favorite_border</span>
        </button>
        <div
          className={`absolute bottom-3 left-3 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider ${property.status === "FOR SALE" ? "bg-nordic-dark/90" : "bg-mosque/90"
            }`}
        >
          {property.status === "FOR SALE" ? dictionary.statusFilter.sale : dictionary.statusFilter.rent}
        </div>
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-baseline mb-2">
          <h3 className="font-bold text-lg text-nordic-dark">
            ${property.price.toLocaleString()}
            {property.price_per_month && (
              <span className="text-sm font-normal text-nordic-muted">{dictionary.propertyCard.perMonth}</span>
            )}
          </h3>
        </div>
        <h4 className="text-nordic-dark font-medium truncate mb-1">
          {(dictionary as any).propertyNames?.[property.title] || property.title}
        </h4>
        <p className="text-nordic-muted text-xs mb-4">{property.location}</p>
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1 text-nordic-muted text-xs">
            <span className="material-icons text-sm text-mosque/80">king_bed</span>{" "}
            {property.beds}
          </div>
          <div className="flex items-center gap-1 text-nordic-muted text-xs">
            <span className="material-icons text-sm text-mosque/80">bathtub</span>{" "}
            {property.baths}
          </div>
          <div className="flex items-center gap-1 text-nordic-muted text-xs">
            <span className="material-icons text-sm text-mosque/80">square_foot</span>{" "}
            {property.area}m²
          </div>
        </div>
      </div>
    </Link>
  );
}
