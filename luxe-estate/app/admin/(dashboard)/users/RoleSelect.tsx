"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { updateUserRole } from "./actions";

export default function RoleSelect({ userId, initialRole }: { userId: string; initialRole: string }) {
  const [isPending, startTransition] = useTransition();
  const [role, setRole] = useState(initialRole);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleRoleChange = (newRole: string) => {
    setRole(newRole);
    setError(null);
    setIsOpen(false);

    startTransition(async () => {
      const result = await updateUserRole(userId, newRole);
      if (!result.success) {
        setError(result.error || "Failed to update role");
        setRole(initialRole);
      }
    });
  };

  const getRoleLabel = (r: string) => {
    switch (r) {
      case 'admin': return 'Administrator';
      case 'user': return 'User';
      default: return r;
    }
  };

  return (
    <div className="flex flex-col items-end gap-1 relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        disabled={isPending}
        className="inline-flex items-center px-4 py-2 border border-nordic-dark/10 bg-white shadow-sm text-xs font-medium rounded-lg text-nordic-dark hover:bg-nordic-dark hover:text-white focus:outline-none transition-colors w-full md:w-auto justify-center disabled:opacity-50"
      >
        {isPending ? 'Updating...' : 'Change Role'}
        <span className={`material-icons text-[16px] ml-2 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
          {isPending ? 'refresh' : 'expand_more'}
        </span>
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-48 rounded-lg shadow-dropdown bg-mosque ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden z-50 origin-top-right animate-fade-in-down">
          <div className="py-1" role="menu">
            <button
              onClick={() => handleRoleChange('admin')}
              className={`w-full text-left group flex items-center px-4 py-3 text-xs transition-colors ${role === 'admin' ? 'bg-white/20 text-white font-medium' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
              role="menuitem"
            >
              <span className={`material-icons text-sm mr-3 ${role === 'admin' ? 'text-white' : 'text-white/50 group-hover:text-white'}`}>
                shield
              </span>
              Administrator
            </button>
            <button
              onClick={() => handleRoleChange('user')}
              className={`w-full text-left group flex items-center px-4 py-3 text-xs transition-colors ${role === 'user' ? 'bg-white/20 text-white font-medium' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
              role="menuitem"
            >
              <span className={`material-icons text-sm mr-3 ${role === 'user' ? 'text-white' : 'text-white/50 group-hover:text-white'}`}>
                person
              </span>
              User
            </button>
          </div>
        </div>
      )}
      {error && <span className="absolute top-[120%] right-0 text-xs text-red-500 whitespace-nowrap bg-white px-2 py-1 shadow-sm rounded border border-red-100 z-50">{error}</span>}
    </div>
  );
}
