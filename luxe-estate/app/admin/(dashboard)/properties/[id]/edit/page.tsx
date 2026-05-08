import PropertyForm from "../../PropertyForm";
import Link from "next/link";
import AdminUserMenu from "../../../AdminUserMenu";
import { createServerSupabase } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createServerSupabase();
  const { id } = await params;

  const { data: { user } } = await supabase.auth.getUser();
  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || "Admin";
  const avatarUrl = user?.user_metadata?.avatar_url;

  // Fetch property and its images
  const { data: property, error } = await supabase
    .from("properties")
    .select("*, property_images(*)")
    .eq("id", id)
    .single();

  if (error || !property) {
    notFound();
  }

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white border-b border-mosque/10 backdrop-blur-md bg-opacity-90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
                <span className="material-symbols-outlined text-mosque text-2xl">apartment</span>
                <span className="font-bold text-lg text-nordic-dark tracking-tight">LuxeEstate</span>
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <AdminUserMenu userName={userName} userRole="Administrator" avatarUrl={avatarUrl} />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-200 pb-8">
          <div className="space-y-4">
            <nav aria-label="Breadcrumb" className="flex">
              <ol className="flex items-center space-x-2 text-sm text-gray-500 font-medium">
                <li><Link className="hover:text-mosque transition-colors" href="/admin/properties">Properties</Link></li>
                <li><span className="material-icons text-xs text-gray-400">chevron_right</span></li>
                <li aria-current="page" className="text-nordic-dark">Edit Property</li>
              </ol>
            </nav>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-nordic-dark tracking-tight mb-2">Edit Property</h1>
              <p className="text-base text-gray-500 max-w-2xl font-normal">
                Update the details for "{property.title}".
              </p>
            </div>
          </div>
        </header>

        <PropertyForm property={property} />
      </main>
    </>
  );
}
