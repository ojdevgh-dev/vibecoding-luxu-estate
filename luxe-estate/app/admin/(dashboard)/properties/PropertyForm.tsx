"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Property, PropertyStatus, PropertyType, PropertyImage } from "@/lib/supabase/types";
import MapClientWrapper from "@/app/components/MapClientWrapper";

interface PropertyFormProps {
  property?: Property;
}

const AVAILABLE_AMENITIES = [
  "Swimming Pool",
  "Garden",
  "Air Conditioning",
  "Smart Home",
  "Gym",
  "Security",
  "Balcony",
  "Parking",
];

export default function PropertyForm({ property }: PropertyFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: property?.title || "",
    slug: property?.slug || "",
    price: property?.price || "",
    price_per_month: property?.price_per_month || "",
    status: property?.status || "FOR SALE",
    type: property?.type || "Apartment",
    description: property?.description || "",
    location: property?.location || "",
    latitude: property?.latitude ?? "",
    longitude: property?.longitude ?? "",
    area: property?.area || "",
    year_built: property?.year_built || "",
    beds: Math.floor(Number(property?.beds || 0)),
    baths: Math.floor(Number(property?.baths || 0)),
    parking: Math.floor(Number(property?.parking || 0)),
    amenities: property?.amenities || [],
    is_featured: property?.is_featured || "FALSE",
    is_new: property?.is_new || false,
  });

  const [existingImages, setExistingImages] = useState<PropertyImage[]>(
    property?.property_images || (property?.image_url ? [{
      id: 'main',
      property_id: property.id,
      url: property.image_url,
      is_primary: true,
      display_order: 0,
      created_at: new Date().toISOString()
    }] : [])
  );
  
  const [newImages, setNewImages] = useState<File[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      
      if (id === "is_new") {
        setFormData(prev => ({ ...prev, is_new: checked }));
      } else if (id === "is_featured") {
        setFormData(prev => ({ ...prev, is_featured: checked ? "TRUE" : "FALSE" }));
      } else if (AVAILABLE_AMENITIES.includes(id)) {
        // Handle amenities checkboxes
        setFormData(prev => {
          const newAmenities = checked
            ? [...(prev.amenities || []), id]
            : (prev.amenities || []).filter(a => a !== id);
          return { ...prev, amenities: newAmenities };
        });
      }
    } else {
      setFormData(prev => ({ ...prev, [id]: value }));
    }
  };

  const increment = (field: "beds" | "baths" | "parking") => {
    setFormData(prev => ({ ...prev, [field]: Number(prev[field]) + 1 }));
  };

  const decrement = (field: "beds" | "baths" | "parking") => {
    setFormData(prev => ({ ...prev, [field]: Math.max(0, Number(prev[field]) - 1) }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setNewImages(prev => [...prev, ...filesArray]);
    }
  };

  const removeNewImage = (index: number) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (imageId: string) => {
    if (imageId !== 'main') {
      setImagesToDelete(prev => [...prev, imageId]);
    }
    setExistingImages(prev => prev.filter(img => img.id !== imageId));
  };

  const handleSubmit = async (e: React.FormEvent, saveAsDraft: boolean = false) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // 1. Prepare Property Data
      let propertyId = property?.id;
      let finalSlug = formData.slug || formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      
      // Auto generate slug if it's empty
      if (!finalSlug) finalSlug = `property-${Date.now()}`;

      const propertyRecord = {
        title: formData.title,
        slug: finalSlug,
        price: Number(formData.price) || 0,
        price_per_month: formData.price_per_month ? Number(formData.price_per_month) : null,
        status: formData.status as PropertyStatus,
        type: formData.type as PropertyType,
        description: formData.description,
        location: formData.location,
        latitude: formData.latitude !== "" ? Number(formData.latitude) : null,
        longitude: formData.longitude !== "" ? Number(formData.longitude) : null,
        area: Number(formData.area) || 0,
        year_built: formData.year_built ? Number(formData.year_built) : null,
        beds: Number(formData.beds),
        baths: Number(formData.baths),
        parking: Number(formData.parking),
        amenities: formData.amenities,
        is_featured: formData.is_featured,
        is_new: formData.is_new,
        // if editing, preserve image_url temporarily
        ...(property ? {} : { image_url: "" }),
      };

      if (!propertyId) {
        // INSERT
        const { data: insertedProperty, error: insertError } = await supabase
          .from("properties")
          .insert([propertyRecord])
          .select()
          .single();

        if (insertError) throw insertError;
        propertyId = insertedProperty.id;
      } else {
        // UPDATE
        const { error: updateError } = await supabase
          .from("properties")
          .update(propertyRecord)
          .eq("id", propertyId);

        if (updateError) throw updateError;
      }

      // 2. Handle Images Uploads
      let mainImageUrl = property?.image_url || "";
      let hasUploadedMain = false;
      const uploadedImageRecords: any[] = [];

      // Delete images marked for deletion
      if (imagesToDelete.length > 0) {
        for (const imgId of imagesToDelete) {
           await supabase.from("property_images").delete().eq("id", imgId);
        }
      }

      for (let i = 0; i < newImages.length; i++) {
        const file = newImages[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${propertyId}/${Date.now()}-${i}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("imagenes-propiedades")
          .upload(fileName, file, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("imagenes-propiedades")
          .getPublicUrl(uploadData.path);

        const isPrimary = !hasUploadedMain && (!existingImages || existingImages.length === 0);
        
        if (isPrimary) {
          mainImageUrl = publicUrl;
          hasUploadedMain = true;
        }

        uploadedImageRecords.push({
          property_id: propertyId,
          url: publicUrl,
          is_primary: isPrimary,
          display_order: existingImages.length + i,
        });
      }

      // Insert new images to property_images table
      if (uploadedImageRecords.length > 0) {
        const { error: imagesInsertError } = await supabase
          .from("property_images")
          .insert(uploadedImageRecords);
          
        if (imagesInsertError) throw imagesInsertError;
      }

      // If we uploaded a primary image, update the main image_url in properties table
      if (hasUploadedMain && mainImageUrl) {
        const { error: mainImageUpdateError } = await supabase
          .from("properties")
          .update({ image_url: mainImageUrl })
          .eq("id", propertyId);
          
        if (mainImageUpdateError) throw mainImageUpdateError;
      }

      // Redirect back to properties list
      router.push("/admin/properties");
      router.refresh();

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while saving the property.");
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={(e) => handleSubmit(e, false)} className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      {error && (
        <div className="xl:col-span-12 bg-red-50 text-red-600 p-4 rounded-lg border border-red-200">
          {error}
        </div>
      )}
      
      <div className="xl:col-span-8 space-y-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-hint-of-green flex items-center gap-3 bg-gradient-to-r from-hint-of-green/20 to-transparent">
            <div className="w-8 h-8 rounded-full bg-hint-of-green flex items-center justify-center text-mosque">
              <span className="material-icons text-lg">info</span>
            </div>
            <h2 className="text-xl font-bold text-nordic-dark">Basic Information</h2>
          </div>
          <div className="p-8 space-y-6">
            <div className="group">
              <label className="block text-sm font-medium text-nordic-dark mb-1.5" htmlFor="title">Property Title <span className="text-red-500">*</span></label>
              <input 
                required
                className="w-full text-base px-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic-dark placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all" 
                id="title" 
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g. Modern Penthouse with Ocean View" 
                type="text"
              />
            </div>
            
            <div className="group">
              <label className="block text-sm font-medium text-nordic-dark mb-1.5" htmlFor="slug">Slug (URL)</label>
              <input 
                className="w-full text-base px-4 py-2.5 rounded-md border-gray-200 bg-gray-50 text-gray-500 placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all" 
                id="slug" 
                value={formData.slug}
                onChange={handleInputChange}
                placeholder="auto-generated-if-empty" 
                type="text"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-nordic-dark mb-1.5" htmlFor="price">Price <span className="text-red-500">*</span></label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input 
                    required
                    className="w-full pl-7 pr-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic-dark placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-medium" 
                    id="price" 
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0.00" 
                    type="number"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-nordic-dark mb-1.5" htmlFor="price_per_month">Price / Month</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input 
                    className="w-full pl-7 pr-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic-dark placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-medium" 
                    id="price_per_month" 
                    value={formData.price_per_month}
                    onChange={handleInputChange}
                    placeholder="0.00" 
                    type="number"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-nordic-dark mb-1.5" htmlFor="status">Status</label>
                <select 
                  className="w-full px-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic-dark focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base cursor-pointer" 
                  id="status"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  <option value="FOR SALE">For Sale</option>
                  <option value="FOR RENT">For Rent</option>
                  <option value="SOLD">Sold</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-nordic-dark mb-1.5" htmlFor="type">Property Type</label>
                <select 
                  className="w-full px-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic-dark focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base cursor-pointer" 
                  id="type"
                  value={formData.type}
                  onChange={handleInputChange}
                >
                  <option value="Apartment">Apartment</option>
                  <option value="House">House</option>
                  <option value="Villa">Villa</option>
                  <option value="Penthouse">Penthouse</option>
                  <option value="Commercial">Commercial</option>
                </select>
              </div>
            </div>
            
            <div className="flex gap-6 pt-4">
               <label className="flex items-center gap-2.5 cursor-pointer group">
                  <input 
                    id="is_featured"
                    checked={formData.is_featured === "TRUE"}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-mosque border-gray-300 rounded focus:ring-mosque" 
                    type="checkbox"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-nordic-dark transition-colors">Featured Property</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer group">
                  <input 
                    id="is_new"
                    checked={formData.is_new}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-mosque border-gray-300 rounded focus:ring-mosque" 
                    type="checkbox"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-nordic-dark transition-colors">New Construction</span>
                </label>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-hint-of-green flex items-center gap-3 bg-gradient-to-r from-hint-of-green/20 to-transparent">
            <div className="w-8 h-8 rounded-full bg-hint-of-green flex items-center justify-center text-mosque">
              <span className="material-icons text-lg">description</span>
            </div>
            <h2 className="text-xl font-bold text-nordic-dark">Description</h2>
          </div>
          <div className="p-8">
            <textarea 
              className="w-full px-4 py-3 rounded-md border-gray-200 bg-white text-nordic-dark placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base leading-relaxed resize-y min-h-[200px]" 
              id="description" 
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe the property features, neighborhood, and unique selling points..."
            ></textarea>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-hint-of-green flex justify-between items-center bg-gradient-to-r from-hint-of-green/20 to-transparent">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-hint-of-green flex items-center justify-center text-mosque">
                <span className="material-icons text-lg">image</span>
              </div>
              <h2 className="text-xl font-bold text-nordic-dark">Gallery</h2>
            </div>
            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">JPG, PNG, WEBP</span>
          </div>
          <div className="p-8">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="relative border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/50 p-10 text-center hover:bg-hint-of-green/30 hover:border-mosque/40 transition-colors cursor-pointer group"
            >
              <input 
                ref={fileInputRef}
                className="hidden" 
                multiple 
                type="file"
                accept="image/*"
                onChange={handleFileChange}
              />
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-mosque group-hover:scale-110 transition-transform duration-300">
                  <span className="material-icons text-2xl">cloud_upload</span>
                </div>
                <div className="space-y-1">
                  <p className="text-base font-medium text-nordic-dark">Click to add images</p>
                  <p className="text-xs text-gray-400">Max file size 5MB per image</p>
                </div>
              </div>
            </div>

            {/* Images Preview Grid */}
            {(existingImages.length > 0 || newImages.length > 0) && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                
                {/* Existing Images */}
                {existingImages.map((img, idx) => (
                  <div key={img.id} className="aspect-square rounded-lg overflow-hidden relative group shadow-sm bg-gray-100">
                    <img alt={`Property img ${idx}`} className="w-full h-full object-cover" src={img.url} />
                    <div className="absolute inset-0 bg-nordic-dark/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]">
                      <button onClick={() => removeExistingImage(img.id)} className="w-8 h-8 rounded-full bg-white text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors" type="button">
                        <span className="material-icons text-sm">delete</span>
                      </button>
                    </div>
                    {idx === 0 && <span className="absolute top-2 left-2 bg-mosque text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm uppercase tracking-wider">Main</span>}
                  </div>
                ))}

                {/* New Uploading Images */}
                {newImages.map((file, idx) => (
                  <div key={`new-${idx}`} className="aspect-square rounded-lg overflow-hidden relative group shadow-sm bg-gray-100">
                    <img alt={`New file ${idx}`} className="w-full h-full object-cover" src={URL.createObjectURL(file)} />
                    <div className="absolute inset-0 bg-nordic-dark/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]">
                      <button onClick={() => removeNewImage(idx)} className="w-8 h-8 rounded-full bg-white text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors" type="button">
                        <span className="material-icons text-sm">delete</span>
                      </button>
                    </div>
                    <span className="absolute top-2 right-2 bg-blue-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm uppercase tracking-wider">New</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="xl:col-span-4 space-y-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-hint-of-green flex items-center gap-3 bg-gradient-to-r from-hint-of-green/20 to-transparent">
            <div className="w-8 h-8 rounded-full bg-hint-of-green flex items-center justify-center text-mosque">
              <span className="material-icons text-lg">place</span>
            </div>
            <h2 className="text-lg font-bold text-nordic-dark">Location</h2>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-nordic-dark mb-1.5" htmlFor="location">Address</label>
              <input 
                className="w-full px-4 py-2.5 rounded-md border-gray-200 bg-white text-nordic-dark placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm" 
                id="location" 
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Street Address, City, Zip" 
                type="text"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5" htmlFor="latitude">
                  <span className="flex items-center gap-1">
                    <span className="material-icons text-xs text-mosque">explore</span>
                    Latitude
                  </span>
                </label>
                <input 
                  className="w-full px-3 py-2 rounded-md border-gray-200 bg-gray-50 text-nordic-dark placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque focus:bg-white transition-all text-sm" 
                  id="latitude" 
                  value={formData.latitude}
                  onChange={handleInputChange}
                  placeholder="e.g. 19.4326" 
                  type="number"
                  step="any"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5" htmlFor="longitude">
                  <span className="flex items-center gap-1">
                    <span className="material-icons text-xs text-mosque">explore</span>
                    Longitude
                  </span>
                </label>
                <input 
                  className="w-full px-3 py-2 rounded-md border-gray-200 bg-gray-50 text-nordic-dark placeholder-gray-400 focus:ring-1 focus:ring-mosque focus:border-mosque focus:bg-white transition-all text-sm" 
                  id="longitude" 
                  value={formData.longitude}
                  onChange={handleInputChange}
                  placeholder="e.g. -99.1332" 
                  type="number"
                  step="any"
                />
              </div>
            </div>
            <div className="relative h-48 w-full rounded-lg overflow-hidden bg-gray-100 border border-gray-200 z-0">
              <MapClientWrapper 
                location={formData.location || "Location not set"} 
                latitude={formData.latitude !== "" ? Number(formData.latitude) : null}
                longitude={formData.longitude !== "" ? Number(formData.longitude) : null}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden sticky top-24">
          <div className="px-6 py-4 border-b border-hint-of-green flex items-center gap-3 bg-gradient-to-r from-hint-of-green/20 to-transparent">
            <div className="w-8 h-8 rounded-full bg-hint-of-green flex items-center justify-center text-mosque">
              <span className="material-icons text-lg">straighten</span>
            </div>
            <h2 className="text-lg font-bold text-nordic-dark">Details</h2>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="group">
                <label className="text-xs text-gray-500 font-medium mb-1 block" htmlFor="area">Area (m² o sqft)</label>
                <input 
                  className="w-full text-left px-3 py-2 rounded border-gray-200 bg-gray-50 text-nordic-dark focus:bg-white focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm" 
                  id="area" 
                  value={formData.area}
                  onChange={handleInputChange}
                  placeholder="0" 
                  type="number"
                />
              </div>
              <div className="group">
                <label className="text-xs text-gray-500 font-medium mb-1 block" htmlFor="year_built">Year Built</label>
                <input 
                  className="w-full text-left px-3 py-2 rounded border-gray-200 bg-gray-50 text-nordic-dark focus:bg-white focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm" 
                  id="year_built" 
                  value={formData.year_built}
                  onChange={handleInputChange}
                  placeholder="YYYY" 
                  type="number"
                />
              </div>
            </div>
            
            <hr className="border-gray-100"/>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-nordic-dark flex items-center gap-2">
                  <span className="material-icons text-gray-400 text-sm">bed</span> Bedrooms
                </label>
                <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
                  <button onClick={() => decrement("beds")} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-100" type="button">-</button>
                  <input className="w-10 text-center border-none bg-transparent text-nordic-dark p-0 focus:ring-0 text-sm font-medium" readOnly type="text" value={formData.beds}/>
                  <button onClick={() => increment("beds")} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-100" type="button">+</button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-nordic-dark flex items-center gap-2">
                  <span className="material-icons text-gray-400 text-sm">shower</span> Bathrooms
                </label>
                <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
                  <button onClick={() => decrement("baths")} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-100" type="button">-</button>
                  <input className="w-10 text-center border-none bg-transparent text-nordic-dark p-0 focus:ring-0 text-sm font-medium" readOnly type="text" value={formData.baths}/>
                  <button onClick={() => increment("baths")} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-100" type="button">+</button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-nordic-dark flex items-center gap-2">
                  <span className="material-icons text-gray-400 text-sm">directions_car</span> Parking
                </label>
                <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm">
                  <button onClick={() => decrement("parking")} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-100" type="button">-</button>
                  <input className="w-10 text-center border-none bg-transparent text-nordic-dark p-0 focus:ring-0 text-sm font-medium" readOnly type="text" value={formData.parking}/>
                  <button onClick={() => increment("parking")} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-100" type="button">+</button>
                </div>
              </div>
            </div>

            <hr className="border-gray-100"/>
            
            <div>
              <h3 className="text-sm font-bold text-nordic-dark mb-3 uppercase tracking-wider text-xs text-gray-500">Amenities</h3>
              <div className="space-y-2">
                {AVAILABLE_AMENITIES.map((amenity) => (
                  <label key={amenity} className="flex items-center gap-2.5 cursor-pointer group">
                    <input 
                      id={amenity}
                      checked={(formData.amenities || []).includes(amenity)}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-mosque border-gray-300 rounded focus:ring-mosque" 
                      type="checkbox"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-nordic-dark transition-colors">{amenity}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="pt-6">
              <button 
                disabled={isLoading}
                type="submit" 
                className="w-full px-5 py-3 rounded-lg bg-mosque hover:bg-nordic-dark text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="material-icons animate-spin text-sm">sync</span>
                ) : (
                  <span className="material-icons text-sm">save</span>
                )}
                {isLoading ? "Saving..." : property ? "Update Property" : "Save Property"}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-xl md:hidden z-40 flex gap-3">
        <button 
          type="button" 
          onClick={() => router.back()}
          className="flex-1 py-3 rounded-lg border border-gray-300 bg-white text-nordic-dark font-medium"
        >
          Cancel
        </button>
        <button 
          disabled={isLoading}
          type="submit" 
          className="flex-1 py-3 rounded-lg bg-mosque text-white font-medium flex justify-center items-center gap-2 disabled:opacity-70"
        >
          {isLoading ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}
