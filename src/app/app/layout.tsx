import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser, sanitizeUser } from "@/lib/auth";
import { readDbAsync } from "@/lib/db";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  const db = await readDbAsync();
  const tenant = db.tenants.find((t) => t.id === user.tenantId);

  return (
    <AppShell user={sanitizeUser(user)} tenantName={tenant?.name || "Workspace"}>
      {children}
    </AppShell>
  );
}
