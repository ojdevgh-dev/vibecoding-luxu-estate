"use client";

import { useState, useRef, useEffect } from "react";
import { createClient } from "../../../lib/supabase/client";
import { useRouter } from "next/navigation";

export default function AdminUserMenu({ userName = "Admin User", userRole = "Premium Account", avatarUrl }: { userName?: string, userRole?: string, avatarUrl?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
  };

  const initial = userName ? userName.charAt(0).toUpperCase() : "A";

  return (
    <div className="relative flex items-center gap-3 pl-4 border-l border-gray-200" ref={dropdownRef}>
      <div className="flex flex-col items-end hidden sm:flex">
        <span className="text-sm font-semibold text-nordic-dark">{userName}</span>
        <span className="text-xs text-gray-500">{userRole}</span>
      </div>
      
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="h-9 w-9 flex items-center justify-center rounded-full bg-mosque text-white overflow-hidden ring-2 ring-white hover:ring-mosque/20 transition-all focus:outline-none"
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt={userName} className="h-full w-full object-cover" />
        ) : (
          initial
        )}
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 right-0 w-48 rounded-lg shadow-dropdown bg-white ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden z-50 origin-top-right animate-fade-in-down">
          <div className="py-1" role="menu">
            <div className="px-4 py-3 border-b border-gray-100 sm:hidden">
              <p className="text-sm font-semibold text-nordic-dark">{userName}</p>
              <p className="text-xs text-gray-500">{userRole}</p>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full text-left group flex items-center px-4 py-3 text-sm text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
              role="menuitem"
            >
              <span className="material-icons text-base mr-3 text-red-400 group-hover:text-red-500">
                logout
              </span>
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
