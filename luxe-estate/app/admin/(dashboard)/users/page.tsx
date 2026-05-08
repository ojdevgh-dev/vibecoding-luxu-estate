import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import RoleSelect from "./RoleSelect";
import AdminUserMenu from "../AdminUserMenu";

export const dynamic = "force-dynamic";

export default async function UsersAdminPage() {
  const supabase = await createServerSupabase();
  
  // We fetch the user using getUser to avoid security warnings with getSession
  const { data: { user } } = await supabase.auth.getUser();
  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || "Admin";
  const avatarUrl = user?.user_metadata?.avatar_url;

  const { data: users, error } = await supabase.rpc("get_users_for_admin");

  if (error) {
    return <div className="p-4 text-red-500">Error loading users: {error.message}</div>;
  }

  return (
    <>
      <nav className="bg-white border-b border-nordic-dark/5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
          <div className="flex items-center gap-12">
            <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
              <span className="material-symbols-outlined text-mosque text-2xl">apartment</span>
              <span className="font-bold text-lg text-nordic-dark tracking-tight">LuxeEstate</span>
            </Link>
            <div className="hidden md:flex space-x-8">
              <Link href="/admin/properties" className="text-nordic-dark/60 hover:text-mosque px-1 py-2 text-sm font-medium transition-colors">Dashboard</Link>
              <Link href="/admin/properties" className="text-nordic-dark/60 hover:text-mosque px-1 py-2 text-sm font-medium transition-colors">Properties</Link>
              <Link href="/admin/users" className="text-mosque border-b-2 border-mosque px-1 py-2 text-sm font-medium">Users</Link>
              <Link href="#" className="text-nordic-dark/60 hover:text-mosque px-1 py-2 text-sm font-medium transition-colors">Inquiries</Link>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <button className="text-nordic-dark/60 hover:text-mosque transition-colors">
              <span className="material-symbols-outlined text-xl">search</span>
            </button>
            <button className="text-nordic-dark/60 hover:text-mosque transition-colors relative">
              <span className="material-symbols-outlined text-xl">notifications</span>
              <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
            </button>
            <AdminUserMenu userName={userName} userRole="Administrator" avatarUrl={avatarUrl} />
          </div>
        </div>
      </nav>

      <header className="w-full pt-8 pb-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-nordic-dark">User Directory</h1>
            <p className="text-nordic-dark/60 mt-1 text-sm">Manage user access and roles for your properties.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative group w-full md:w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="material-icons text-nordic-dark/40 group-focus-within:text-mosque text-xl">search</span>
              </div>
              <input 
                className="block w-full pl-10 pr-3 py-2.5 border-none rounded-lg bg-white text-nordic-dark shadow-soft placeholder:text-nordic-dark/30 focus:ring-2 focus:ring-mosque focus:bg-white transition-all text-sm outline-none" 
                placeholder="Search by name, email..." 
                type="text" 
              />
            </div>
            <button className="bg-mosque hover:bg-mosque/90 text-white px-5 py-2.5 rounded-lg text-sm font-medium shadow-md shadow-mosque/20 transition-all transform hover:-translate-y-0.5 inline-flex items-center gap-2 whitespace-nowrap">
              <span className="material-icons text-base">add</span> Add User
            </button>
          </div>
        </div>
        
        <div className="mt-8 flex gap-6 border-b border-nordic-dark/10 overflow-x-auto">
          <button className="pb-3 text-sm font-semibold text-mosque border-b-2 border-mosque">All Users</button>
          <button className="pb-3 text-sm font-medium text-nordic-dark/60 hover:text-nordic-dark transition-colors">Agents</button>
          <button className="pb-3 text-sm font-medium text-nordic-dark/60 hover:text-nordic-dark transition-colors">Brokers</button>
          <button className="pb-3 text-sm font-medium text-nordic-dark/60 hover:text-nordic-dark transition-colors">Admins</button>
        </div>
      </header>

      <main className="flex-grow px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-12 space-y-4">
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 text-xs font-semibold uppercase tracking-wider text-nordic-dark/50 mb-2">
          <div className="col-span-4">User Details</div>
          <div className="col-span-3">Role & Status</div>
          <div className="col-span-3">Performance</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {users?.map((u: any, index: number) => {
          const isEven = index % 2 === 0;
          const bgClass = isEven ? "bg-white border-gray-100 hover:bg-hint-of-green" : "bg-hint-of-green border-transparent";
          const isAdmin = u.role === 'admin';
          const roleBadgeClass = isAdmin 
            ? "bg-nordic-dark text-white" 
            : "bg-gray-100 text-gray-600";

          return (
            <div key={u.id} className={`user-card group relative rounded-xl p-5 shadow-sm border flex flex-col md:grid md:grid-cols-12 gap-4 items-center z-[${users.length - index}] transition-all duration-200 ${bgClass}`}>
              <div className="col-span-12 md:col-span-4 flex items-center w-full">
                <div className="relative flex-shrink-0">
                  <div className={`h-12 w-12 rounded-full flex items-center justify-center text-xl text-white ${isAdmin ? 'bg-mosque' : 'bg-nordic-dark/40'}`}>
                    {u.email.charAt(0).toUpperCase()}
                  </div>
                  <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-400 ring-2 ring-white"></span>
                </div>
                <div className="ml-4 overflow-hidden">
                  <div className="text-sm font-bold text-nordic-dark truncate">{u.email.split('@')[0]}</div>
                  <div className="text-xs text-nordic-dark/60 truncate">{u.email}</div>
                  <div className="mt-1 text-[10px] px-2 py-0.5 inline-block bg-black/5 rounded text-nordic-dark/60">ID: #{u.id.substring(0, 8)}</div>
                </div>
              </div>
              
              <div className="col-span-12 md:col-span-3 w-full flex items-center justify-between md:justify-start gap-4">
                <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${roleBadgeClass}`}>
                  {isAdmin ? 'Administrator' : 'User'}
                </span>
                <div className="flex items-center text-xs text-nordic-dark/60">
                  <span className="material-icons text-[14px] mr-1 text-mosque">check_circle</span>
                  Active
                </div>
              </div>
              
              <div className="col-span-12 md:col-span-3 w-full grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-nordic-dark/50">Properties</div>
                  <div className="text-sm font-semibold text-nordic-dark">-</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-nordic-dark/50">Joined</div>
                  <div className="text-sm font-semibold text-nordic-dark">Recent</div>
                </div>
              </div>
              
              <div className="col-span-12 md:col-span-2 w-full flex justify-end relative">
                <RoleSelect userId={u.id} initialRole={u.role || 'user'} />
              </div>
            </div>
          );
        })}

        {(!users || users.length === 0) && (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
            <span className="material-icons text-nordic-dark/30 text-4xl mb-3 block">group_off</span>
            <p className="text-nordic-dark/60">No users found</p>
          </div>
        )}
      </main>

      <footer className="mt-auto border-t border-nordic-dark/5 bg-background-light py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-nordic-dark/60">
                Showing <span className="font-medium text-nordic-dark">1</span> to <span className="font-medium text-nordic-dark">{users?.length || 0}</span> of <span className="font-medium text-nordic-dark">{users?.length || 0}</span> users
              </p>
            </div>
            <div>
              <nav aria-label="Pagination" className="relative z-0 inline-flex rounded-md shadow-none -space-x-px">
                <button className="relative inline-flex items-center px-2 py-2 rounded-l-md text-sm font-medium text-nordic-dark/50 hover:text-mosque transition-colors">
                  <span className="sr-only">Previous</span>
                  <span className="material-icons text-xl">chevron_left</span>
                </button>
                <button aria-current="page" className="z-10 bg-mosque text-white relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md mx-1 shadow-sm">
                  1
                </button>
                <button className="relative inline-flex items-center px-2 py-2 rounded-r-md text-sm font-medium text-nordic-dark/50 hover:text-mosque transition-colors">
                  <span className="sr-only">Next</span>
                  <span className="material-icons text-xl">chevron_right</span>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
