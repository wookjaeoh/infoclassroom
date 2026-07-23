"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { APP_NAME } from "@/lib/constants";

export default function ReapplyPage() {
  const router = useRouter();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [officePhone, setOfficePhone] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/auth/reapply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loginId,
          password,
          officePhone: officePhone.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "재신청에 실패했습니다.");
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
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">재신청</h1>
          <p className="mt-2 text-sm text-stone-600">
            거절된 계정으로 다시 승인을 요청합니다.
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-2xl border border-stone-200 bg-white/80 p-5"
        >
          <label className="block space-y-1.5">
            <span className="text-sm text-stone-600">아이디</span>
            <input
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-teal-700"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-stone-600">비밀번호</span>
            <input
              type="password"
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-teal-700"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-stone-600">내선/교무실 전화 (선택)</span>
            <input
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-teal-700"
              value={officePhone}
              onChange={(e) => setOfficePhone(e.target.value)}
            />
          </label>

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
            {loading ? "처리 중…" : "재신청"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-stone-600">
          <Link href="/login" className="font-medium text-teal-800 underline">
            로그인으로
          </Link>
        </p>
      </div>
    </div>
  );
}
