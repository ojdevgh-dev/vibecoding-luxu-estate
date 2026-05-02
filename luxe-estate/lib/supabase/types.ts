export type PropertyStatus = "FOR SALE" | "FOR RENT" | "SOLD";
export type PropertyType = "House" | "Apartment" | "Villa" | "Penthouse";

export type Property = {
  id: string;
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
  created_at: string;
};
