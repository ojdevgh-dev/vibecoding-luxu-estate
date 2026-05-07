export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full bg-background-light font-display text-nordic-dark flex flex-col antialiased">
      {children}
    </div>
  );
}
