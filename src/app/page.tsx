import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE } from "@/app/api/auth/route";
import { SignalScoutApp } from "@/components/SignalScoutApp";
import { getIntegrationStatuses, PLAN_CATALOG } from "@/lib/config";
import { applyOwnerFreeAccess, getStore } from "@/lib/store";

async function AuthenticatedDashboard() {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get(AUTH_COOKIE)?.value;

  if (!authCookie) {
    redirect("/login");
  }

  let parsedUser: { name?: string; email?: string } = {};
  try {
    parsedUser = JSON.parse(authCookie);
  } catch {
    redirect("/login");
  }

  const store = getStore();
  const activeUser = {
    ...store.user,
    name: parsedUser.name || store.user.name,
    email: parsedUser.email || store.user.email,
    signedIn: true,
  };
  const usage = applyOwnerFreeAccess(activeUser.email);

  return (
    <SignalScoutApp
      initialData={{
        user: activeUser,
        usage,
        businesses: store.businesses,
        campaigns: store.campaigns,
        leads: store.leads,
        savedLists: store.savedLists,
        templates: store.templates,
        sessions: store.sessions,
        jobs: store.jobs,
        jobHistory: store.jobHistory,
        notifications: store.notifications,
        teamMembers: store.teamMembers,
        invoices: store.invoices,
        security: store.security,
        integrations: getIntegrationStatuses(),
        plans: PLAN_CATALOG,
      }}
    />
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-xs font-medium text-slate-500">
          Loading SignalScout workspace...
        </div>
      }
    >
      <AuthenticatedDashboard />
    </Suspense>
  );
}
