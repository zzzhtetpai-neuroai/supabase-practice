"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export async function addMemo(formData: FormData) {
  const content = String(formData.get("content") ?? "").trim();
  if (!content) return;

  const supabase = await createClient();
  await supabase.from("memos").insert({ content });
  revalidatePath("/members");
}

export async function deleteMemo(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("memos").delete().eq("id", id);
  revalidatePath("/members");
}
