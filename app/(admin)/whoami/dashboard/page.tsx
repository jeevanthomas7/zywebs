import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Client from "@/models/Client";
import DashboardClient, { type ClientRecord } from "./dashboard-client";

async function WhoAmIDashboardGate() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/whoami");
  }

  let initialClients: ClientRecord[] = [];
  let initialDbError: string | null = null;

  try {
    await connectDB();
    const docs = await Client.find({}).sort({ createdAt: -1 }).lean();
    initialClients = docs.map((doc) => ({
      _id: String(doc._id),
      clientName: doc.clientName ?? "",
      businessName: doc.businessName ?? "",
      domainName: doc.domainName ?? "",
      domainPurchasedDate: doc.domainPurchasedDate ?? "",
      domainRenewalDate: doc.domainRenewalDate ?? "",
      phone: doc.phone ?? "",
      email: doc.email ?? "",
      password: doc.password ?? "",
      completedDate: doc.completedDate ?? "",
      createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
    }));
  } catch (error) {
    initialDbError =
      error instanceof Error ? error.message : "Could not connect to MongoDB.";
  }

  return (
    <DashboardClient
      initialClients={initialClients}
      initialDbError={initialDbError}
      username={session.username}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-neutral-100 text-xs text-neutral-500">
          Loading dashboard...
        </div>
      }
    >
      <WhoAmIDashboardGate />
    </Suspense>
  );
}
