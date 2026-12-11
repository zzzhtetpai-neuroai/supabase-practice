import { Suspense } from "react";
import Link from "next/link";
import { login, signup } from "./actions";

type Props = { searchParams: Promise<{ message?: string }> };

async function Message({ searchParams }: Props) {
  const { message } = await searchParams;
  if (!message) return null;
  return <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{message}</p>;
}

export default function LoginPage({ searchParams }: Props) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-slate-800">ログイン / 新規登録</h1>

        <label className="block">
          <span className="text-sm text-slate-600">メールアドレス</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-slate-900"
          />
        </label>

        <label className="block">
          <span className="text-sm text-slate-600">パスワード（6文字以上）</span>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="current-password"
            className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-slate-900"
          />
        </label>

        <div className="flex gap-2">
          <button formAction={login} className="flex-1 rounded-lg bg-blue-600 py-2 font-bold text-white hover:bg-blue-700">
            ログイン
          </button>
          <button formAction={signup} className="flex-1 rounded-lg border border-blue-600 py-2 font-bold text-blue-600 hover:bg-blue-50">
            新規登録
          </button>
        </div>

        <Suspense fallback={null}>
          <Message searchParams={searchParams} />
        </Suspense>

        <Link href="/" className="block text-center text-sm text-slate-500 underline">
          トップへ戻る
        </Link>
      </form>
    </main>
  );
}