"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { categorize } from "@/lib/categorize";

export async function createGig(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const budget = Number(formData.get("budget"));
  const category = categorize(title, description);

  const { data, error } = await supabase
    .from("gigs")
    .insert({ owner_id: user.id, title, description, budget, category })
    .select("id")
    .single();

  if (error || !data) {
    redirect(
      `/gigs/new?error=${encodeURIComponent(error?.message ?? "Could not create gig")}`,
    );
  }

  revalidatePath("/");
  redirect(`/gigs/${data.id}`);
}

export async function updateGig(gigId: string, formData: FormData) {
  const supabase = await createClient();

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const budget = Number(formData.get("budget"));
  const category = categorize(title, description);

  await supabase
    .from("gigs")
    .update({ title, description, budget, category })
    .eq("id", gigId);

  revalidatePath(`/gigs/${gigId}`);
  redirect(`/gigs/${gigId}`);
}

export async function deleteGig(gigId: string) {
  const supabase = await createClient();
  await supabase.from("gigs").delete().eq("id", gigId);
  revalidatePath("/");
  redirect("/dashboard");
}

export async function applyToGig(gigId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const message = formData.get("message") as string;

  await supabase.from("applications").insert({
    gig_id: gigId,
    applicant_id: user.id,
    message,
  });

  revalidatePath(`/gigs/${gigId}`);
}

export async function acceptApplication(gigId: string, applicationId: string) {
  const supabase = await createClient();

  await supabase
    .from("applications")
    .update({ status: "accepted" })
    .eq("id", applicationId);

  await supabase
    .from("applications")
    .update({ status: "rejected" })
    .eq("gig_id", gigId)
    .neq("id", applicationId);

  await supabase.from("gigs").update({ status: "in_progress" }).eq("id", gigId);

  revalidatePath(`/gigs/${gigId}`);
  revalidatePath("/dashboard");
}
