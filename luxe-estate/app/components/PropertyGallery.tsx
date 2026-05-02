"use client";

import { useState } from "react";
import type { Property } from "../../lib/supabase/types";

interface PropertyGalleryProps {
  property: Property;
  primaryImage: string;
  secondaryImages: string[];
}

export default function PropertyGallery({ property, primaryImage, secondaryImages }: PropertyGalleryProps) {
  const [activeImage, setActiveImage] = useState(primaryImage);

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl shadow-sm group">
        <img 
          alt={property.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
          src={activeImage} 
        />
        <div className="absolute top-4 left-4 flex gap-2">
          {property.is_featured === "TRUE" && (
            <span className="bg-mosque text-white text-xs font-medium px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">Premium</span>
          )}
          {property.is_new && (
            <span className="bg-white/90 backdrop-blur text-nordic text-xs font-medium px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">New</span>
          )}
          <span className="bg-white/90 backdrop-blur text-nordic text-xs font-medium px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">{property.status}</span>
        </div>
        <button className="absolute bottom-4 right-4 bg-white/90 hover:bg-white text-nordic px-4 py-2 rounded-lg text-sm font-medium shadow-lg backdrop-blur transition-all flex items-center gap-2">
          <span className="material-icons text-sm">grid_view</span>
          View All Photos
        </button>
      </div>
      
      {secondaryImages.length > 0 && (
        <div className="flex gap-4 overflow-x-auto scrollbar-hide p-2 -mx-2 snap-x">
          {/* Always include the primary image in the thumbnails as well */}
          <div 
            className={`flex-none w-48 aspect-[4/3] rounded-lg overflow-hidden cursor-pointer transition-all snap-start ${activeImage === primaryImage ? 'ring-2 ring-mosque ring-offset-2 ring-offset-clear-day opacity-100' : 'opacity-70 hover:opacity-100'}`}
            onMouseEnter={() => setActiveImage(primaryImage)}
          >
            <img alt="Primary Image" className="w-full h-full object-cover" src={primaryImage} />
          </div>
          {secondaryImages.map((imgUrl, idx) => (
            <div 
              key={idx} 
              className={`flex-none w-48 aspect-[4/3] rounded-lg overflow-hidden cursor-pointer transition-all snap-start ${activeImage === imgUrl ? 'ring-2 ring-mosque ring-offset-2 ring-offset-clear-day opacity-100' : 'opacity-70 hover:opacity-100'}`}
              onMouseEnter={() => setActiveImage(imgUrl)}
            >
              <img alt={`Property Image ${idx + 1}`} className="w-full h-full object-cover" src={imgUrl} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
