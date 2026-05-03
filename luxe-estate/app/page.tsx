import Navbar from "./components/Navbar";
import FeaturedPropertyCard from "./components/FeaturedPropertyCard";
import MarketPropertyCard from "./components/MarketPropertyCard";
import Pagination from "./components/Pagination";
import SearchSection from "./components/SearchSection";
import StatusFilter from "./components/StatusFilter";
import { supabase } from "../lib/supabase/server";
import type { Property } from "../lib/supabase/types";

const PAGE_SIZE = 8;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const params = await searchParams;
  
  const pageParam = params.page;
  const currentPage = Math.max(1, parseInt(pageParam ?? "1", 10));
  const offset = (currentPage - 1) * PAGE_SIZE;

  // Extract filters
  const q = params.q;
  const type = params.type;
  const minPrice = params.minPrice;
  const maxPrice = params.maxPrice;
  const beds = params.beds;
  const baths = params.baths;
  const status = params.status;

  const hasActiveFilters = Boolean(
    q || 
    (type && type !== "Any Type" && type !== "All") || 
    minPrice || 
    maxPrice || 
    beds || 
    baths || 
    (status && status !== "All")
  );

  // Build Market Properties Query
  let query = supabase
    .from("properties")
    .select("*", { count: "exact" })
    .eq("is_featured", "FALSE")
    .order("created_at", { ascending: true })
    .range(offset, offset + PAGE_SIZE - 1);

  if (q) {
    // Filter by title or location
    query = query.or(`title.ilike.%${q}%,location.ilike.%${q}%`);
  }
  if (type && type !== "Any Type" && type !== "All") {
    query = query.eq("type", type);
  }
  if (minPrice) {
    query = query.gte("price", parseInt(minPrice, 10));
  }
  if (maxPrice) {
    query = query.lte("price", parseInt(maxPrice, 10));
  }
  if (beds) {
    query = query.gte("beds", parseInt(beds, 10));
  }
  if (baths) {
    query = query.gte("baths", parseInt(baths, 10));
  }
  if (status && status !== "All") {
    query = query.eq("status", status);
  }

  const { data: marketProperties, count } = await query;

  // Fetch featured properties (all, no pagination) only if no filters are active
  let featuredProperties: Property[] | null = null;
  if (!hasActiveFilters) {
    const { data } = await supabase
      .from("properties")
      .select("*")
      .eq("is_featured", "TRUE")
      .order("created_at", { ascending: true });
    featuredProperties = data as Property[];
  }

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <section className="py-12 md:py-16">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-nordic-dark leading-tight">
              Find your{" "}
              <span className="relative inline-block">
                <span className="relative z-10 font-medium">sanctuary</span>
                <span className="absolute bottom-2 left-0 w-full h-3 bg-mosque/20 -rotate-1 z-0"></span>
              </span>
              .
            </h1>
            <SearchSection />
          </div>
        </section>

        {!hasActiveFilters && featuredProperties && featuredProperties.length > 0 && (
          <section className="mb-16">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-2xl font-light text-nordic-dark">
                  Featured Collections
                </h2>
                <p className="text-nordic-muted mt-1 text-sm">
                  Curated properties for the discerning eye.
                </p>
              </div>
              <a
                className="hidden sm:flex items-center gap-1 text-sm font-medium text-mosque hover:opacity-70 transition-opacity"
                href="#"
              >
                View all <span className="material-icons text-sm">arrow_forward</span>
              </a>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {featuredProperties.map((property) => (
                <FeaturedPropertyCard key={property.id} property={property} />
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-light text-nordic-dark">
                {hasActiveFilters ? "Search Results" : "New in Market"}
              </h2>
              <p className="text-nordic-muted mt-1 text-sm">
                {hasActiveFilters 
                  ? `Found ${count || 0} properties matching your criteria.`
                  : "Fresh opportunities added this week."}
              </p>
            </div>
            <StatusFilter />
          </div>
          
          {marketProperties && marketProperties.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {(marketProperties as Property[]).map((property) => (
                <MarketPropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center bg-white rounded-xl shadow-soft">
              <span className="material-icons text-4xl text-nordic-muted/50 mb-4 block">search_off</span>
              <h3 className="text-xl font-medium text-nordic-dark">No properties found</h3>
              <p className="text-nordic-muted mt-2">Try adjusting your filters or search criteria.</p>
            </div>
          )}

          {totalPages > 1 && (
            <Pagination currentPage={currentPage} totalPages={totalPages} />
          )}
        </section>
      </main>
    </>
  );
}
