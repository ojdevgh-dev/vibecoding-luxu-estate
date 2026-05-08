export type PropertyStatus = "FOR SALE" | "FOR RENT" | "SOLD";
export type PropertyType = "House" | "Apartment" | "Villa" | "Penthouse";

export type PropertyImage = {
  id: string;
  property_id: string;
  url: string;
  is_primary: boolean;
  display_order: number;
  created_at: string;
};

export type Property = {
  id: string;
  slug: string;
  title: string;
  location: string;
  price: number;
  price_per_month: number | null;
  beds: number;
  baths: number;
  area: number;
  image_url: string;
  is_featured: "TRUE" | "FALSE" | "NULL";
  is_new: boolean;
  status: PropertyStatus;
  type: PropertyType;
  description: string | null;
  year_built: number | null;
  parking: number | null;
  amenities: string[] | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  property_images?: PropertyImage[];
};
