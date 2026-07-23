"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { APP_NAME } from "@/lib/constants";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    loginId: "",
    password: "",
    name: "",
    officePhone: "",
    adminCode: "",
  });
  const [showAdmin, setShowAdmin] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          adminCode: showAdmin ? form.adminCode : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "가입에 실패했습니다.");
        return;
      }
      setMessage(data.message);
      setTimeout(() => router.push("/login"), 1200);
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-[radial-gradient(ellipse_at_top,#dce9e6_0%,#f7f4ef_55%)] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-sm font-medium tracking-wide text-teal-800">
            {APP_NAME}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">회원가입</h1>
          <p className="mt-2 text-sm text-stone-600">
            가입 후 관리자 승인이 필요합니다.
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-2xl border border-stone-200 bg-white/80 p-5"
        >
          {(
            [
              ["loginId", "아이디 (사번 등)", "text"],
              ["password", "비밀번호 (6자 이상)", "password"],
              ["name", "이름", "text"],
              ["officePhone", "내선/교무실 전화", "tel"],
            ] as const
          ).map(([key, label, type]) => (
            <label key={key} className="block space-y-1.5">
              <span className="text-sm text-stone-600">{label}</span>
              <input
                type={type}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 outline-none focus:border-teal-700"
                value={form[key]}
                onChange={(e) => set(key, e.target.value)}
                required
              />
            </label>
          ))}

          <label className="flex items-center gap-2 text-sm text-stone-600">
            <input
              type="checkbox"
              checked={showAdmin}
              onChange={(e) => setShowAdmin(e.target.checked)}
            />
            관리자 가입 코드가 있습니다
          </label>

          {showAdmin ? (
            <label className="block space-y-1.5">
              <span className="text-sm text-stone-600">관리자 가입 코드</span>
              <input
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 outline-none focus:border-teal-700"
                value={form.adminCode}
                onChange={(e) => set("adminCode", e.target.value)}
                required={showAdmin}
              />
            </label>
          ) : null}

          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
              {error}
            </p>
          ) : null}
          {message ? (
            <p className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-950">
              {message}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-teal-800 px-3 py-2.5 font-medium text-white hover:bg-teal-900 disabled:opacity-60"
          >
            {loading ? "처리 중…" : "가입 신청"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-stone-600">
          이미 계정이 있나요?{" "}
          <Link href="/login" className="font-medium text-teal-800 underline">
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
}
