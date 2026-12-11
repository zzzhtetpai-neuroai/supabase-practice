import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";

async function Status() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user ? (
    <div className="space-y-3">
      <p className="text-slate-600">{user.email} でログイン中</p>
      <Link href="/members" className="inline-block rounded-lg bg-blue-600 px-6 py-2 font-bold text-white hover:bg-blue-700">
        会員ページへ
      </Link>
    </div>
  ) : (
    <div className="space-y-3">
      <p className="text-slate-600">ログインしていません</p>
      <Link href="/login" className="inline-block rounded-lg bg-blue-600 px-6 py-2 font-bold text-white hover:bg-blue-700">
        ログイン / 新規登録
      </Link>
    </div>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-8 text-center shadow">
        <h1 className="text-3xl font-bold text-slate-800">supabase-practice</h1>
        <p className="text-sm text-slate-500">Next.js + Supabase のログインとメモ</p>
        <Suspense fallback={<p className="text-slate-400">確認中...</p>}>
          <Status />
        </Suspense>
      </div>
    </main>
  );
}