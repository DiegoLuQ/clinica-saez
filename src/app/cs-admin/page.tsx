import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import AdminDashboard from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "cs-admin | Panel Administrativo · Clínica Sáez",
  robots: { index: false, follow: false },
};

export default async function CsAdminPage() {
  const session = await getAdminSession();

  return (
    <AdminDashboard
      initialUser={
        session ? { id: Number(session.sub), username: session.username } : null
      }
    />
  );
}
