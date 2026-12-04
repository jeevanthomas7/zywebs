import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import LoginForm from "./login-form";

async function WhoAmILoginGate() {
  const session = await getAdminSession();
  if (session) {
    redirect("/whoami/dashboard");
  }
  return <LoginForm />;
}

export default function WhoAmIPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-neutral-100 text-xs text-neutral-500">
          Loading...
        </div>
      }
    >
      <WhoAmILoginGate />
    </Suspense>
  );
}
