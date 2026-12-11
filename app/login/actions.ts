"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

function readForm(formData: FormData) {
  return {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
}

export async function login(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(readForm(formData));

  if (error) {
    redirect("/login?message=" + encodeURIComponent("ログインに失敗しました：" + error.message));
  }

  revalidatePath("/", "layout");
  redirect("/members");
}

export async function signup(formData: FormData) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp(readForm(formData));

  if (error) {
    redirect("/login?message=" + encodeURIComponent("登録に失敗しました：" + error.message));
  }

  if (!data.session) {
    redirect(
      "/login?message=" +
        encodeURIComponent("確認メールを送りました。メールのリンクを開いてからログインしてください")
    );
  }

  revalidatePath("/", "layout");
  redirect("/members");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}