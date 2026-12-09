import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { wantsNotifications } from "@/lib/analytics";

// linkType is like "linkedin_hero" or "email_cta"; the part before "_" names the link.
const LINK_NAMES: Record<string, string> = { linkedin: "LinkedIn", github: "GitHub", twitter: "X", email: "email", project: "project" };

export async function POST(req: NextRequest) {
  try {
    const { portfolioId, linkType, linkUrl, linkName } = await req.json();

    if (!portfolioId || !linkType) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Fire-and-forget — don't block the user's click
    await prisma.linkClick.create({
      data: { portfolioId, linkType, linkUrl: linkUrl || null },
    });

    // Generate real-time notification for the portfolio owner
    const portfolio = await prisma.portfolio.findUnique({
      where: { id: portfolioId },
      include: { user: true }
    });

    if (portfolio?.user && await wantsNotifications(portfolio.user.clerkUserId)) {
      const message = linkName 
        ? `Someone clicked your project "${linkName}".`
        : `Someone clicked your ${LINK_NAMES[linkType.split("_")[0]] ?? linkType.split("_")[0]} link.`;

      await prisma.notification.create({
        data: {
          userId: portfolio.user.id,
          title: "Link clicked",
          message: message,
          type: "engagement",
          icon: "MousePointer2"
        }
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[TRACK_CLICK_ERROR]", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
