import Link from "next/link";
import SignOutButton from "./SignOutButton";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gray-50/50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200/60 shadow-sm flex flex-col">
        <div className="h-20 flex items-center px-6 border-b border-gray-100">
          <Link href="/" className="flex items-center gap-2 cursor-pointer group">
            <div className="w-8 h-8 rounded-lg bg-mosque flex items-center justify-center transition-transform group-hover:scale-105">
              <span className="material-icons text-white text-sm">dashboard</span>
            </div>
            <span className="text-lg font-semibold tracking-tight text-nordic-dark group-hover:text-mosque transition-colors">
              Admin Panel
            </span>
          </Link>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2">
          <Link
            href="/admin/properties"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:text-mosque hover:bg-mosque/5 transition-all group"
          >
            <span className="material-icons text-gray-400 group-hover:text-mosque transition-colors">home_work</span>
            Properties
          </Link>
          <Link
            href="/admin/users"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:text-mosque hover:bg-mosque/5 transition-all group"
          >
            <span className="material-icons text-gray-400 group-hover:text-mosque transition-colors">people</span>
            Users & Roles
          </Link>
        </nav>
        
        <div className="p-4 border-t border-gray-100 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-500 hover:text-nordic-dark hover:bg-gray-100 transition-all"
          >
            <span className="material-icons text-gray-400">arrow_back</span>
            Back to Site
          </Link>
          <SignOutButton />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-200/60 flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-xl font-semibold text-nordic-dark">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 rounded-full bg-mosque/10 flex items-center justify-center text-mosque">
              <span className="material-icons text-sm">admin_panel_settings</span>
            </div>
          </div>
        </header>
        <div className="flex-1 p-8 overflow-auto">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
