import { createServerSupabase } from "@/lib/supabase/server";
import RoleSelect from "./RoleSelect";

export const dynamic = "force-dynamic";

export default async function UsersAdminPage() {
  const supabase = await createServerSupabase();
  const { data: users, error } = await supabase.rpc("get_users_for_admin");

  if (error) {
    return <div className="p-4 text-red-500">Error loading users: {error.message}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-nordic-dark">Users & Roles</h2>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500 font-semibold">
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">User ID</th>
              <th className="px-6 py-4 text-right">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users?.map((u: any) => (
              <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-mosque/10 flex items-center justify-center text-mosque flex-shrink-0">
                      <span className="material-icons text-sm">person</span>
                    </div>
                    <div>
                      <p className="font-medium text-nordic-dark text-sm">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500 font-mono text-xs">{u.id}</td>
                <td className="px-6 py-4 text-right">
                  <RoleSelect userId={u.id} initialRole={u.role || 'user'} />
                </td>
              </tr>
            ))}
            {(!users || users.length === 0) && (
              <tr>
                <td colSpan={3} className="px-6 py-12 text-center text-gray-500">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
