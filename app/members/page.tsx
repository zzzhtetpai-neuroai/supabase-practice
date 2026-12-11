import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { logout } from "../login/actions";
import { addMemo, deleteMemo } from "./actions";

async function MembersContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: memos, error } = await supabase
    .from("memos")
    .select("id, content, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between rounded-2xl bg-white p-6 shadow">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">会員ページ</h1>
          <p className="text-sm text-slate-500">{user.email} でログイン中</p>
        </div>
        <form action={logout}>
          <button className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100">
            ログアウト
          </button>
        </form>
      </div>

      <form action={addMemo} className="flex gap-2 rounded-2xl bg-white p-4 shadow">
        <input
          name="content"
          required
          placeholder="メモを入力"
          className="flex-1 rounded-lg border border-slate-300 p-2 text-slate-900"
        />
        <button className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700">保存</button>
      </form>

      {error && <p className="rounded-lg bg-red-50 p-3 text-red-700">エラー：{error.message}</p>}

      <ul className="space-y-2">
        {memos?.length === 0 && <p className="text-center text-slate-500">まだメモがありません</p>}
        {memos?.map((memo) => (
          <li key={memo.id} className="flex items-center justify-between rounded-xl bg-white p-4 shadow">
            <div>
              <p className="text-slate-800">{memo.content}</p>
              <p className="text-xs text-slate-400">
                {new Date(memo.created_at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })}
              </p>
            </div>
            <form action={deleteMemo}>
              <input type="hidden" name="id" value={memo.id} />
              <button className="text-sm text-red-500 hover:underline">削除</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function MembersPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <Suspense fallback={<p className="text-center text-slate-500">読み込み中...</p>}>
        <MembersContent />
      </Suspense>
    </main>
  );
}