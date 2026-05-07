"use client";

import { useState, useTransition } from "react";
import { updateUserRole } from "./actions";

export default function RoleSelect({ userId, initialRole }: { userId: string; initialRole: string }) {
  const [isPending, startTransition] = useTransition();
  const [role, setRole] = useState(initialRole);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value;
    setRole(newRole);
    setError(null);

    startTransition(async () => {
      const result = await updateUserRole(userId, newRole);
      if (!result.success) {
        setError(result.error || "Failed to update role");
        setRole(initialRole);
      }
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="relative">
        <select
          value={role}
          onChange={handleChange}
          disabled={isPending}
          className={`appearance-none bg-white border ${
            error ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-mosque'
          } text-sm rounded-lg focus:ring-2 focus:border-transparent block w-32 px-3 py-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
          {isPending ? (
            <span className="material-icons text-sm animate-spin">refresh</span>
          ) : (
            <span className="material-icons text-sm">expand_more</span>
          )}
        </div>
      </div>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
