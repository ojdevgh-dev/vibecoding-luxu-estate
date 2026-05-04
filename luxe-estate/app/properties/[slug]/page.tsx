import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import LanguageSelector from "../../components/LanguageSelector";
import MapClientWrapper from "../../components/MapClientWrapper";
import PropertyGallery from "../../components/PropertyGallery";
import { notFound } from "next/navigation";
import type { Property, PropertyImage } from "../../../lib/supabase/types";
import { cookies } from "next/headers";
import { getDictionary } from "../../../lib/i18n/dictionaries";
import { i18n, Locale } from "../../../lib/i18n/config";

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default async function PropertyDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const cookieStore = await cookies();
  const localeCookie = cookieStore.get('NEXT_LOCALE')?.value as Locale | undefined;
  const locale = localeCookie && i18n.locales.includes(localeCookie) ? localeCookie : i18n.defaultLocale;
  const dictionary = await getDictionary(locale);

  // Fetch the property by slug
  const { data: propertyData, error } = await supabase
    .from("properties")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !propertyData) {
    notFound();
  }

  const property: Property = propertyData;

  // Fetch property images
  const { data: imagesData } = await supabase
    .from("property_images")
    .select("*")
    .eq("property_id", property.id)
    .order("display_order", { ascending: true });

  const images: PropertyImage[] = imagesData || [];
  
  // If there are no images in the secondary table, use the main image_url as a fallback array
  const allImages = images.length > 0 
    ? images.map(img => img.url) 
    : [property.image_url];
    
  const primaryImage = allImages[0];
  const secondaryImages = allImages.slice(1);

  return (
    <div className="bg-clear-day text-nordic min-h-screen selection:bg-mosque/20">
      <nav className="sticky top-0 z-50 bg-clear-day border-b border-mosque/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <Link href="/" className="flex-shrink-0 flex items-center gap-2">
              <span className="material-symbols-outlined text-mosque text-3xl font-bold">villa</span>
              <span className="font-bold text-xl tracking-tight text-nordic">LuxeEstate</span>
            </Link>
            <div className="hidden md:flex items-center space-x-10">
              <Link className="relative text-sm font-semibold text-nordic hover:text-mosque transition-colors py-2" href="/">
                {dictionary.propertyDetails.home}
              </Link>
              <Link className="relative text-sm font-semibold text-nordic hover:text-mosque transition-colors py-2" href="#">
                {dictionary.navbar.buy}
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-mosque"></span>
              </Link>
              <Link className="text-sm font-semibold text-nordic/70 hover:text-mosque transition-colors py-2" href="#">{dictionary.navbar.rent}</Link>
              <Link className="text-sm font-semibold text-nordic/70 hover:text-mosque transition-colors py-2" href="#">{dictionary.navbar.sell}</Link>
              <Link className="text-sm font-semibold text-nordic/70 hover:text-mosque transition-colors py-2" href="#">{dictionary.navbar.savedHomes}</Link>
            </div>
            <div className="flex items-center gap-2">
              <LanguageSelector />
              <button className="p-2 text-nordic hover:text-mosque transition-colors">
                <span className="material-symbols-outlined">search</span>
              </button>
              <button className="p-2 text-nordic hover:text-mosque transition-colors relative">
                <span className="material-symbols-outlined">notifications</span>
                <span className="absolute top-2 right-2 w-2 h-2 bg-mosque rounded-full"></span>
              </button>
              <button className="ml-2 flex items-center gap-2 p-1 rounded-full hover:bg-mosque/5 transition-colors">
                <div className="w-9 h-9 rounded-full bg-mosque/10 overflow-hidden border border-mosque/20">
                  <img alt="User Profile" className="w-full h-full object-cover" src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          
          <div className="lg:col-span-8 space-y-4">
            <PropertyGallery property={property} primaryImage={primaryImage} secondaryImages={secondaryImages} />
          </div>

          <div className="lg:col-span-4 relative">
            <div className="sticky top-28 space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-mosque/5">
                <div className="mb-4">
                  <h1 className="text-5xl font-display font-semibold text-nordic mb-3">
                    {(dictionary as any).propertyNames?.[property.title] || property.title}
                  </h1>
                  <div className="text-3xl font-light text-mosque mb-2">${property.price.toLocaleString()}</div>
                  <p className="text-nordic/60 font-medium flex items-center gap-1">
                    <span className="material-icons text-mosque text-sm">location_on</span>
                    {property.location}
                  </p>
                </div>
                <div className="h-px bg-slate-100 my-6"></div>
                <div className="flex items-center gap-4 mb-6">
                  <img alt="Agent" className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm" src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80" />
                  <div>
                    <h3 className="font-semibold text-nordic">Sarah Jenkins</h3>
                    <div className="flex items-center gap-1 text-xs text-mosque font-medium">
                      <span className="material-icons text-[14px]">star</span>
                      <span>{dictionary.propertyDetails.topRatedAgent}</span>
                    </div>
                  </div>
                  <div className="ml-auto flex gap-2">
                    <button className="p-2 rounded-full bg-mosque/10 text-mosque hover:bg-mosque hover:text-white transition-colors">
                      <span className="material-icons text-sm">chat</span>
                    </button>
                    <button className="p-2 rounded-full bg-mosque/10 text-mosque hover:bg-mosque hover:text-white transition-colors">
                      <span className="material-icons text-sm">call</span>
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  <button className="w-full bg-mosque hover:bg-primary-hover text-white py-4 px-6 rounded-lg font-medium transition-all shadow-lg shadow-mosque/20 flex items-center justify-center gap-2 group">
                    <span className="material-icons text-xl group-hover:scale-110 transition-transform">calendar_today</span>
                    {dictionary.propertyDetails.scheduleVisit}
                  </button>
                  <button className="w-full bg-transparent border border-nordic/10 hover:border-mosque text-nordic/80 hover:text-mosque py-4 px-6 rounded-lg font-medium transition-all flex items-center justify-center gap-2">
                    <span className="material-icons text-xl">mail_outline</span>
                    {dictionary.propertyDetails.contactAgent}
                  </button>
                </div>
              </div>

              <div className="bg-white p-2 rounded-xl shadow-sm border border-mosque/5">
                <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-slate-100">
                  <MapClientWrapper location={property.location} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 lg:row-start-2 lg:-mt-8 space-y-8">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-mosque/5 lg:w-[65.5%]">
            <h2 className="text-lg font-semibold mb-6 text-nordic">{dictionary.propertyDetails.propertyFeatures}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="flex flex-col items-center justify-center p-4 bg-mosque/5 rounded-lg border border-mosque/10">
                <span className="material-icons text-mosque text-2xl mb-2">square_foot</span>
                <span className="text-xl font-bold text-nordic">{property.area}</span>
                <span className="text-xs uppercase tracking-wider text-nordic/50">{dictionary.propertyDetails.squareMeters}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 bg-mosque/5 rounded-lg border border-mosque/10">
                <span className="material-icons text-mosque text-2xl mb-2">bed</span>
                <span className="text-xl font-bold text-nordic">{property.beds}</span>
                <span className="text-xs uppercase tracking-wider text-nordic/50">{dictionary.propertyDetails.bedrooms}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 bg-mosque/5 rounded-lg border border-mosque/10">
                <span className="material-icons text-mosque text-2xl mb-2">shower</span>
                <span className="text-xl font-bold text-nordic">{property.baths}</span>
                <span className="text-xs uppercase tracking-wider text-nordic/50">{dictionary.propertyDetails.bathrooms}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 bg-mosque/5 rounded-lg border border-mosque/10">
                <span className="material-icons text-mosque text-2xl mb-2">directions_car</span>
                <span className="text-xl font-bold text-nordic">2</span>
                <span className="text-xs uppercase tracking-wider text-nordic/50">{dictionary.propertyDetails.garage}</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-mosque/5 lg:w-[65.5%]">
            <h2 className="text-lg font-semibold mb-4 text-nordic">{dictionary.propertyDetails.aboutThisHome}</h2>
            <div className="prose prose-slate max-w-none text-nordic/70 leading-relaxed">
              <p className="mb-4 font-medium text-lg">
                {(dictionary as any).propertyNames?.[property.title] || property.title}
              </p>
              <p>
                {dictionary.propertyDetails.description.replace('{location}', property.location)}
              </p>
            </div>
            <button className="mt-4 text-mosque font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all">
              {dictionary.propertyDetails.readMore}
              <span className="material-icons text-sm">arrow_forward</span>
            </button>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-mosque/5 lg:w-[65.5%]">
            <h2 className="text-lg font-semibold mb-6 text-nordic">{dictionary.propertyDetails.amenities}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
              <div className="flex items-center gap-3 text-nordic/70">
                <span className="material-icons text-mosque/60 text-sm">check_circle</span>
                <span>{dictionary.propertyDetails.amenitySmartHome}</span>
              </div>
              <div className="flex items-center gap-3 text-nordic/70">
                <span className="material-icons text-mosque/60 text-sm">check_circle</span>
                <span>{dictionary.propertyDetails.amenityPool}</span>
              </div>
              <div className="flex items-center gap-3 text-nordic/70">
                <span className="material-icons text-mosque/60 text-sm">check_circle</span>
                <span>{dictionary.propertyDetails.amenityHeating}</span>
              </div>
              <div className="flex items-center gap-3 text-nordic/70">
                <span className="material-icons text-mosque/60 text-sm">check_circle</span>
                <span>{dictionary.propertyDetails.amenityEV}</span>
              </div>
            </div>
          </div>

          <div className="bg-mosque/5 p-6 rounded-xl border border-mosque/10 flex flex-col sm:flex-row items-center justify-between gap-6 lg:w-[65.5%]">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white rounded-full text-mosque shadow-sm">
                <span className="material-icons">calculate</span>
              </div>
              <div>
                <h3 className="font-semibold text-nordic">{dictionary.propertyDetails.estimatedPayment}</h3>
                <p className="text-sm text-nordic/60">{dictionary.propertyDetails.startingFrom} <strong className="text-mosque">${(property.price * 0.005).toLocaleString()}/mo</strong> {dictionary.propertyDetails.withDownPayment}</p>
              </div>
            </div>
            <button className="whitespace-nowrap px-4 py-2 bg-white border border-nordic/10 rounded-lg text-sm font-semibold hover:border-mosque transition-colors text-nordic">
              {dictionary.propertyDetails.calculateMortgage}
            </button>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 mt-12 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-sm text-nordic/50">
            © 2026 LuxeEstate Inc. {dictionary.propertyDetails.home === "Inicio" ? "Todos los derechos reservados." : dictionary.propertyDetails.home === "Accueil" ? "Tous droits réservés." : "All rights reserved."}
          </div>
          <div className="flex gap-6">
            <a className="text-nordic/40 hover:text-mosque transition-colors" href="#">
              <span className="sr-only">Facebook</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"></path></svg>
            </a>
            <a className="text-nordic/40 hover:text-mosque transition-colors" href="#">
              <span className="sr-only">Twitter</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"></path></svg>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
