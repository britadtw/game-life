import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { adminLogout } from "../admin-login/actions";

export const dynamic = "force-dynamic";

export default async function AdminGateLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!(await isAdmin())) {
    redirect("/admin-login");
  }

  return (
    <>
      <div className="flex justify-end px-3 py-1.5 bg-slate-950/80 border-b border-cyan-500/20">
        <form action={adminLogout}>
          <button
            type="submit"
            className="text-xs text-cyan-300/70 hover:text-cyan-200 px-3 py-1"
          >
            登出
          </button>
        </form>
      </div>
      {children}
    </>
  );
}
