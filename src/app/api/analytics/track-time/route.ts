import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { wantsNotifications } from "@/lib/analytics";

export async function POST(req: NextRequest) {
  try {
    const { visitId, durationSeconds } = await req.json();

    if (!visitId || durationSeconds === undefined) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Update the visit with the final duration spent on page
    const visit = await prisma.analyticsVisit.update({
      where: { id: visitId },
      data: {
        durationSeconds: Math.floor(durationSeconds),
      },
      include: {
        portfolio: {
          include: { user: true }
        }
      }
    });

    // Smart Engagement Notification: "Deep Dive" alert at 2 minutes
    if (durationSeconds >= 120 && await wantsNotifications(visit.portfolio.user.clerkUserId)) {
      // Check if we've already sent a deep dive alert for this specific visit
      const alertType = `engagement:deepdive:${visitId}`;
      const existingAlert = await prisma.notification.findFirst({
        where: {
          userId: visit.portfolio.user.id,
          type: alertType
        }
      });

      if (!existingAlert) {
        await prisma.notification.create({
          data: {
            userId: visit.portfolio.user.id,
            title: "Long visit",
            message: "Someone has spent more than two minutes on your page.",
            type: alertType,
            icon: "Zap",
          }
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[TRACK_TIME_ERROR]", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
