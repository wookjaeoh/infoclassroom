"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { APP_NAME } from "@/lib/constants";

type Props = {
  name: string;
  role: "TEACHER" | "ADMIN";
};

const links = [
  { href: "/calendar", label: "예약" },
  { href: "/my", label: "내 예약" },
];

export function AppNav({ name, role }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-[#f7f4ef]/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <Link href="/calendar" className="shrink-0 font-semibold tracking-tight text-stone-900">
          {APP_NAME}
        </Link>
        <nav className="flex flex-1 items-center gap-1 overflow-x-auto text-sm">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-md px-2.5 py-1.5 whitespace-nowrap ${
                  active
                    ? "bg-teal-800 text-white"
                    : "text-stone-600 hover:bg-stone-200/70"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          {role === "ADMIN" ? (
            <Link
              href="/admin/users"
              className={`rounded-md px-2.5 py-1.5 whitespace-nowrap ${
                pathname.startsWith("/admin")
                  ? "bg-teal-800 text-white"
                  : "text-stone-600 hover:bg-stone-200/70"
              }`}
            >
              승인 관리
            </Link>
          ) : null}
        </nav>
        <div className="flex shrink-0 items-center gap-2 text-sm">
          <span className="hidden text-stone-500 sm:inline">{name}</span>
          <button
            type="button"
            onClick={logout}
            className="rounded-md border border-stone-300 px-2.5 py-1.5 text-stone-700 hover:bg-white"
          >
            로그아웃
          </button>
        </div>
      </div>
    </header>
  );
}
