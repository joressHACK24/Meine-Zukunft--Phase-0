import { AppNav } from "@/components/app-nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-wrap">
      <AppNav />
      <main className="container">{children}</main>
    </div>
  );
}
