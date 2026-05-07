"use client";

import LanguageSelector from "./LanguageSelector";
import { useTranslation } from "./LanguageProvider";
import { createClient } from "../../lib/supabase/client";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import Link from "next/link";

export default function Navbar({ user, isAdmin }: { user?: User | null; isAdmin?: boolean }) {
  const { dictionary } = useTranslation();
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.refresh();
  };

  const avatarUrl = user?.user_metadata?.avatar_url;

  return (
    <nav className="sticky top-0 z-50 bg-background-light/95 backdrop-blur-md border-b border-nordic-dark/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-nordic-dark flex items-center justify-center">
              <span className="material-icons text-white text-lg">apartment</span>
            </div>
            <span className="text-xl font-semibold tracking-tight text-nordic-dark">
              LuxeEstate
            </span>
          </Link>
          <div className="hidden md:flex items-center space-x-8">
            <a
              className="text-mosque font-medium text-sm border-b-2 border-mosque px-1 py-1"
              href="#"
            >
              {dictionary.navbar.buy}
            </a>
            <a
              className="text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all"
              href="#"
            >
              {dictionary.navbar.rent}
            </a>
            <a
              className="text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all"
              href="#"
            >
              {dictionary.navbar.sell}
            </a>
            <a
              className="text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all"
              href="#"
            >
              {dictionary.navbar.savedHomes}
            </a>
          </div>
          <div className="flex items-center space-x-6">
            <LanguageSelector />
            <button className="text-nordic-dark hover:text-mosque transition-colors">
              <span className="material-icons">search</span>
            </button>
            <button className="text-nordic-dark hover:text-mosque transition-colors relative">
              <span className="material-icons">notifications_none</span>
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-background-light"></span>
            </button>
            
            <div className="flex items-center gap-2 pl-2 border-l border-nordic-dark/10 ml-2">
              {user ? (
                <div className="relative group">
                  <button className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden ring-2 ring-transparent hover:ring-mosque transition-all focus:outline-none focus:ring-mosque flex items-center justify-center">
                    {avatarUrl ? (
                      <img
                        alt={user.user_metadata?.full_name || "Profile"}
                        className="w-full h-full object-cover"
                        src={avatarUrl}
                      />
                    ) : (
                      <span className="material-icons text-gray-500 text-sm">person</span>
                    )}
                  </button>
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-background-dark rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 border border-gray-100 dark:border-gray-800">
                    <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                       <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{user.user_metadata?.full_name || 'User'}</p>
                       <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                    </div>
                    {isAdmin && (
                      <Link 
                        href="/admin"
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-mosque/10 dark:hover:bg-mosque/20 hover:text-mosque transition-colors"
                      >
                        Admin Panel
                      </Link>
                    )}
                    <button 
                      onClick={handleSignOut}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-mosque/10 dark:hover:bg-mosque/20 hover:text-mosque transition-colors border-t border-gray-100 dark:border-gray-800"
                    >
                      {dictionary.auth?.signOut || "Sign out"}
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="text-sm font-medium text-white bg-mosque hover:bg-mosque/90 px-4 py-2 rounded-lg transition-colors"
                >
                  {dictionary.auth?.signIn || "Sign in"}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="md:hidden border-t border-nordic-dark/5 bg-background-light overflow-hidden h-0 transition-all duration-300">
        <div className="px-4 py-2 space-y-1">
          <a
            className="block px-3 py-2 rounded-md text-base font-medium text-mosque bg-mosque/10"
            href="#"
          >
            {dictionary.navbar.buy}
          </a>
          <a
            className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5"
            href="#"
          >
            {dictionary.navbar.rent}
          </a>
          <a
            className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5"
            href="#"
          >
            {dictionary.navbar.sell}
          </a>
          <a
            className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5"
            href="#"
          >
            {dictionary.navbar.savedHomes}
          </a>
        </div>
      </div>
    </nav>
  );
}
