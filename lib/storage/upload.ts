"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export async function uploadImage(args: { file: File; userId: string; folder: "meals" | "fridge" }) {
  const supabase = createSupabaseBrowserClient();

  const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET ?? "uploads";

  const ext = args.file.name.split(".").pop() || "jpg";
  const path = `${args.folder}/${args.userId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, args.file, { upsert: false, contentType: args.file.type });

  if (error) {
    throw new Error(`Storage upload failed (${bucket}): ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  if (!data.publicUrl) {
    throw new Error("Failed to get public URL");
  }

  return {
    path,
    publicUrl: data.publicUrl,
  };
}

export async function uploadMealImage(args: { file: File; userId: string }) {
  return uploadImage({ ...args, folder: "meals" });
}

export async function uploadFridgeImage(args: { file: File; userId: string }) {
  return uploadImage({ ...args, folder: "fridge" });
}
