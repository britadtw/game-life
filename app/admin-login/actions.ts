"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  verifyPassword,
  issueSessionValue,
  ADMIN_COOKIE,
  ADMIN_COOKIE_MAX_AGE,
} from "@/lib/admin-auth";

export async function adminLogin(formData: FormData) {
  const password = String(formData.get("password") ?? "");

  let ok = false;
  try {
    ok = verifyPassword(password);
  } catch {
    ok = false; // ADMIN_PASSWORD not configured
  }

  if (!ok) {
    redirect("/admin-login?error=1");
  }

  const store = await cookies();
  store.set(ADMIN_COOKIE, issueSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_COOKIE_MAX_AGE,
  });

  redirect("/admin");
}

export async function adminLogout() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect("/admin-login");
}
