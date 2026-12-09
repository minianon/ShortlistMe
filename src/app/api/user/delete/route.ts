import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { supabaseAdmin } from "@/server/supabase";

export async function DELETE(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const client = await clerkClient();

    // 1. Remove the uploaded resume files. Do this before the rows that point at them are gone,
    // and stop if it fails so nothing is left behind in storage without a record.
    const resumes = await prisma.resume.findMany({
      where: { user: { clerkUserId: userId } },
      select: { storageBucket: true, storagePath: true },
    });
    const byBucket = new Map<string, string[]>();
    for (const r of resumes) byBucket.set(r.storageBucket, [...(byBucket.get(r.storageBucket) ?? []), r.storagePath]);
    for (const [bucket, paths] of byBucket) {
      const { error } = await supabaseAdmin.storage.from(bucket).remove(paths);
      if (error) throw new Error(`Couldn't delete your resume files: ${error.message}`);
    }

    // 2. Delete from Prisma (to ensure we don't have orphaned records if Clerk delete fails)
    // Cascade delete on User -> Portfolio and Resume in schema.prisma should take care of children
    await prisma.user.delete({
      where: { clerkUserId: userId }
    });

    // 3. Delete from Clerk
    await client.users.deleteUser(userId);

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error("[USER_DELETE_ERROR]", e);
    return NextResponse.json({ error: e.message || "Failed to delete account" }, { status: 500 });
  }
}
