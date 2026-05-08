import { createServerSupabase } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import AdminUserMenu from "../AdminUserMenu";
import AdminPropertySearch from "./AdminPropertySearch";

export const dynamic = "force-dynamic";

export default async function PropertiesAdminPage(props: { searchParams: Promise<{ page?: string; search?: string }> }) {
  const supabase = await createServerSupabase();
  const searchParams = await props.searchParams;

  // We fetch the user using getUser to avoid security warnings with getSession
  const { data: { user } } = await supabase.auth.getUser();
  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || "Admin";
  const avatarUrl = user?.user_metadata?.avatar_url;

  async function togglePropertyStatus(formData: FormData) {
    "use server";
    const supabaseAction = await createServerSupabase();
    const id = formData.get("id") as string;
    const isActiveStr = formData.get("isActive") as string;
    const isActive = isActiveStr === "true";
    
    await supabaseAction.from("properties").update({ is_active: !isActive }).eq("id", id);
    revalidatePath("/admin/properties");
    revalidatePath("/");
  }

  // Pagination logic
  const page = parseInt(searchParams.page || '1', 10);
  const limit = 10;
  const offset = (page - 1) * limit;
  const searchQuery = searchParams.search || '';

  // Fetch paginated properties with total count
  let query = supabase
    .from("properties")
    .select("*", { count: 'exact' })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (searchQuery) {
    query = query.ilike('title', `%${searchQuery}%`);
  }

  const { data: properties, error, count } = await query;

  if (error) {
    return <div className="p-4 text-red-500">Error loading properties: {error.message}</div>;
  }

  const totalItems = count || 0;
  const totalPages = Math.ceil(totalItems / limit);

  // We need to fetch overall stats. This is a separate lightweight query for dashboard numbers
  const { data: allProps } = await supabase.from("properties").select("status");
  const totalListings = allProps?.length || 0;
  const activeListings = allProps?.filter(p => p.status === 'FOR SALE' || p.status === 'FOR RENT').length || 0;
  const pendingSale = allProps?.filter(p => p.status !== 'FOR SALE' && p.status !== 'FOR RENT').length || 0;

  return (
    <>
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white border-b border-mosque/10 backdrop-blur-md bg-opacity-90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo & Primary Nav */}
            <div className="flex">
              <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
                <span className="material-symbols-outlined text-mosque text-2xl">apartment</span>
                <span className="font-bold text-lg text-nordic-dark tracking-tight">LuxeEstate</span>
              </Link>
              <div className="hidden md:ml-10 md:flex md:space-x-8">
                <Link className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-mosque hover:border-mosque/30 transition-colors" href="/admin/properties">
                  Dashboard
                </Link>
                <Link className="inline-flex items-center px-1 pt-1 border-b-2 border-mosque text-sm font-medium text-nordic-dark" href="/admin/properties">
                  Properties
                </Link>
                <Link className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-mosque hover:border-mosque/30 transition-colors" href="/admin/users">
                  Users
                </Link>
                <Link className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-mosque hover:border-mosque/30 transition-colors" href="#">
                  Finance
                </Link>
              </div>
            </div>
            {/* Secondary Nav / Profile */}
            <div className="flex items-center gap-4">
              <button className="p-2 rounded-full text-gray-400 hover:text-mosque hover:bg-mosque/5 transition-colors">
                <span className="material-icons text-xl">notifications_none</span>
              </button>
              <AdminUserMenu userName={userName} userRole="Administrator" avatarUrl={avatarUrl} />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-nordic-dark tracking-tight">My Properties</h1>
            <p className="text-gray-500 mt-1">Manage your portfolio and track performance.</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <AdminPropertySearch />
            <button className="bg-white border border-gray-200 text-nordic-dark hover:bg-gray-50 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm inline-flex items-center gap-2 whitespace-nowrap">
              <span className="material-icons text-base">filter_list</span> Filter
            </button>
            <Link href="/admin/properties/add" className="bg-mosque hover:bg-mosque/90 text-white px-5 py-2.5 rounded-lg text-sm font-medium shadow-md shadow-mosque/20 transition-all transform hover:-translate-y-0.5 inline-flex items-center gap-2 whitespace-nowrap">
              <span className="material-icons text-base">add</span> Add New Property
            </Link>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-5 rounded-xl border border-mosque/10 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Listings</p>
              <p className="text-2xl font-bold text-nordic-dark mt-1">{totalListings}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-mosque/10 flex items-center justify-center text-mosque">
              <span className="material-icons">apartment</span>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-mosque/10 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Active Properties</p>
              <p className="text-2xl font-bold text-nordic-dark mt-1">{activeListings}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-hint-of-green flex items-center justify-center text-mosque">
              <span className="material-icons">check_circle</span>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-mosque/10 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Other / Pending</p>
              <p className="text-2xl font-bold text-nordic-dark mt-1">{pendingSale}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
              <span className="material-icons">pending</span>
            </div>
          </div>
        </div>

        {/* Property List Container */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Table Header */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50/50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <div className="col-span-6">Property Details</div>
            <div className="col-span-2">Price</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          {/* Dynamic List Items */}
          {properties?.map((property) => {
            const isForSaleOrRent = property.status === 'FOR SALE' || property.status === 'FOR RENT';
            return (
              <div key={property.id} className={`group grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 border-b border-gray-100 transition-all duration-300 items-center ${!property.is_active ? 'opacity-60 grayscale-[0.5] bg-gray-50/50 hover:bg-gray-100/50' : 'hover:bg-background-light'}`}>
                {/* Property Details */}
                <Link href={`/admin/properties/${property.id}/edit`} className="col-span-12 md:col-span-6 flex gap-4 items-center">
                  <div className="relative h-20 w-28 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
                    {property.image_url ? (
                      <img src={property.image_url} alt={property.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <span className="material-icons text-sm">image</span>
                      </div>
                    )}
                    {!property.is_active && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[1px]">
                        <span className="material-icons text-white text-xl">visibility_off</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className={`text-lg font-bold group-hover:text-mosque transition-colors cursor-pointer ${!property.is_active ? 'text-gray-500 line-through' : 'text-nordic-dark'}`}>{property.title}</h3>
                    <p className="text-sm text-gray-500">{property.location}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><span className="material-icons text-[14px]">bed</span> {property.bedrooms || '-'} Beds</span>
                      <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                      <span className="flex items-center gap-1"><span className="material-icons text-[14px]">bathtub</span> {property.bathrooms || '-'} Baths</span>
                      <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                      <span>{property.square_feet ? `${property.square_feet} sqft` : '-'}</span>
                    </div>
                  </div>
                </Link>
                
                {/* Price */}
                <div className="col-span-6 md:col-span-2">
                  <div className="text-base font-semibold text-nordic-dark">
                    ${property.price?.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-400">{property.type}</div>
                </div>
                
                {/* Status */}
                <div className="col-span-6 md:col-span-2 flex flex-col gap-1 items-start">
                  {property.is_active ? (
                    isForSaleOrRent ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-hint-of-green text-mosque border border-mosque/10">
                        <span className="w-1.5 h-1.5 rounded-full bg-mosque mr-1.5"></span>
                        {property.status}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-500 mr-1.5"></span>
                        {property.status || 'Unknown'}
                      </span>
                    )
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600 border border-red-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5"></span>
                      Inactive
                    </span>
                  )}
                </div>
                
                {/* Actions */}
                <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-2">
                  <form action={togglePropertyStatus}>
                    <input type="hidden" name="id" value={property.id} />
                    <input type="hidden" name="isActive" value={String(property.is_active)} />
                    <button 
                      type="submit" 
                      className={`p-2 rounded-lg transition-all tooltip-trigger ${property.is_active ? 'text-gray-400 hover:text-orange-600 hover:bg-orange-50' : 'text-gray-400 hover:text-green-600 hover:bg-green-50'}`}
                      title={property.is_active ? "Deactivate Property" : "Activate Property"}
                    >
                      <span className="material-icons text-xl">
                        {property.is_active ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
          
          {(!properties || properties.length === 0) && (
            <div className="px-6 py-12 text-center text-gray-500">
              <span className="material-icons text-4xl mb-2 text-gray-300">home_work</span>
              <p>No properties found</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 0 && (
            <div className="px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-50/50">
              <div className="text-sm text-gray-500">
                Showing <span className="font-medium text-nordic-dark">{totalItems === 0 ? 0 : offset + 1}</span> to <span className="font-medium text-nordic-dark">{Math.min(offset + limit, totalItems)}</span> of <span className="font-medium text-nordic-dark">{totalItems}</span> results
              </div>
              <div className="flex gap-2 items-center">
                <Link 
                  href={`/admin/properties?page=${page - 1}${searchQuery ? '&search=' + encodeURIComponent(searchQuery) : ''}`}
                  className={`px-3 py-1 text-sm border border-gray-200 rounded-md text-gray-600 hover:bg-white ${page <= 1 ? 'pointer-events-none opacity-50' : ''}`}
                >
                  Previous
                </Link>
                
                <div className="flex gap-1 overflow-x-auto">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <Link
                      key={pageNum}
                      href={`/admin/properties?page=${pageNum}${searchQuery ? '&search=' + encodeURIComponent(searchQuery) : ''}`}
                      className={`px-3 py-1 text-sm border rounded-md ${page === pageNum ? 'bg-mosque text-white border-mosque' : 'border-gray-200 text-gray-600 hover:bg-white'}`}
                    >
                      {pageNum}
                    </Link>
                  ))}
                </div>

                <Link 
                  href={`/admin/properties?page=${page + 1}${searchQuery ? '&search=' + encodeURIComponent(searchQuery) : ''}`}
                  className={`px-3 py-1 text-sm border border-gray-200 rounded-md text-gray-600 hover:bg-white ${page >= totalPages ? 'pointer-events-none opacity-50' : ''}`}
                >
                  Next
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-400">© 2026 Haven Property Management. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
