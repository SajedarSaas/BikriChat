import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser, sanitizeUser } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { AppShell } from "@/components/AppShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  const db = readDb();
  const tenant = db.tenants.find((t) => t.id === user.tenantId);

  return (
    <AppShell user={sanitizeUser(user)} tenantName={tenant?.name || "Workspace"}>
      {children}
    </AppShell>
  );
}
