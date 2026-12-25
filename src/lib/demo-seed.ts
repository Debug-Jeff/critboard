import { hash } from "bcryptjs";
import { db } from "~/server/db";

export const DEMO_ACCOUNTS = {
  lead: {
    email: "jeff@critboard.demo",
    password: "CritBoardDemo2026!",
    displayName: "Jeff Mutugi",
    role: "OWNER" as const,
  },
  reviewer: {
    email: "reviewer@critboard.demo",
    password: "CritBoardDemo2026!",
    displayName: "Amina Wanjiku",
    role: "MEMBER" as const,
  },
  client: {
    email: "client@critboard.demo",
    password: "CritBoardDemo2026!",
    displayName: "Brian Ochieng",
    role: "MEMBER" as const,
  },
};

function makeLexicalDoc(paragraphs: string[]) {
  return {
    root: {
      type: "root",
      version: 1,
      direction: "ltr",
      format: "",
      indent: 0,
      children: paragraphs.map((text) => ({
        type: "paragraph",
        version: 1,
        direction: "ltr",
        format: "",
        indent: 0,
        textFormat: 0,
        textStyle: "",
        children: [
          {
            type: "text",
            version: 1,
            detail: 0,
            format: 0,
            mode: "normal",
            style: "",
            text,
          },
        ],
      })),
    },
  };
}

export async function seedDemoWorkspace(options?: { reset?: boolean }) {
  if (options?.reset) {
    await db.notification.deleteMany();
    await db.reaction.deleteMany();
    await db.comment.deleteMany();
    await db.attachment.deleteMany();
    await db.postProject.deleteMany();
    await db.post.deleteMany();
    await db.draft.deleteMany();
    await db.projectMember.deleteMany();
    await db.projectUrl.deleteMany();
    await db.project.deleteMany();
    await db.passwordResetToken.deleteMany();
    await db.user.deleteMany();
  }

  const existingCount = await db.user.count();
  if (existingCount > 0 && !options?.reset) {
    return { seeded: false, reason: "already_populated" as const };
  }

  const passwordHash = await hash(DEMO_ACCOUNTS.lead.password, 10);

  const [lead, reviewer, client] = await Promise.all([
    db.user.create({
      data: {
        email: DEMO_ACCOUNTS.lead.email,
        passwordHash,
        displayName: DEMO_ACCOUNTS.lead.displayName,
        role: DEMO_ACCOUNTS.lead.role,
      },
    }),
    db.user.create({
      data: {
        email: DEMO_ACCOUNTS.reviewer.email,
        passwordHash,
        displayName: DEMO_ACCOUNTS.reviewer.displayName,
        role: DEMO_ACCOUNTS.reviewer.role,
      },
    }),
    db.user.create({
      data: {
        email: DEMO_ACCOUNTS.client.email,
        passwordHash,
        displayName: DEMO_ACCOUNTS.client.displayName,
        role: DEMO_ACCOUNTS.client.role,
      },
    }),
  ]);

  await db.siteSettings.upsert({
    where: { id: "default" },
    update: { siteName: "CritBoard" },
    create: { id: "default", siteName: "CritBoard" },
  });

  const [capstone, hackathon, clientShop] = await Promise.all([
    db.project.create({
      data: {
        name: "CSC429 Capstone · Halisi Verify",
        description: makeLexicalDoc([
          "Final-year academic certificate issuance & instant QR verification portal.",
        ]),
        createdById: lead.id,
        urls: {
          create: [
            { title: "Live Prototype", url: "https://halisi-nine.vercel.app" },
          ],
        },
        members: {
          create: [
            { userId: lead.id, role: "OWNER" },
            { userId: reviewer.id, role: "MEMBER" },
          ],
        },
      },
    }),
    db.project.create({
      data: {
        name: "Makerspace · BoothCraft 3D",
        description: makeLexicalDoc([
          "Browser-based modular container café and exhibition booth planner built on Three.js WebGPU.",
        ]),
        createdById: lead.id,
        members: {
          create: [
            { userId: lead.id, role: "OWNER" },
            { userId: reviewer.id, role: "MEMBER" },
          ],
        },
      },
    }),
    db.project.create({
      data: {
        name: "Client · Second Crack Coffee",
        description: makeLexicalDoc([
          "Small-batch specialty roaster storefront with live Payload CMS product management.",
        ]),
        createdById: lead.id,
        members: {
          create: [
            { userId: lead.id, role: "OWNER" },
            { userId: client.id, role: "MEMBER" },
          ],
        },
      },
    }),
  ]);

  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000);

  const post1 = await db.post.create({
    data: {
      title: "Certificate verification screen — mobile QR scan flow",
      content: makeLexicalDoc([
        "Cleaned up the public verification result card so employers can check certificate hash, issuer signature, and graduation details without scrolling past raw JSON.",
        "Open question: should we keep the blockchain transaction link collapsed under 'Technical proof' by default so non-technical HR reviewers aren't intimidated?",
      ]),
      liveUrl: "https://halisi-nine.vercel.app",
      reviewStatus: "NEEDS_REVIEW",
      authorId: lead.id,
      createdAt: hoursAgo(2),
      projects: { create: [{ projectId: capstone.id }] },
    },
  });

  const post2 = await db.post.create({
    data: {
      title: "Roast notes & bag weight selector on product cards",
      content: makeLexicalDoc([
        "Updated the Second Crack shop grid so 250g / 1kg pricing updates inline and tasting notes stay readable on warm cream backgrounds.",
        "Ready for client sign-off before we wire the sandbox checkout confirmation screen.",
      ]),
      reviewStatus: "CHANGES_REQUESTED",
      authorId: lead.id,
      createdAt: hoursAgo(11),
      projects: { create: [{ projectId: clientShop.id }] },
    },
  });

  const post3 = await db.post.create({
    data: {
      title: "Container Café preset & KES/USD estimator drawer",
      content: makeLexicalDoc([
        "Replaced skyscraper presets with grounded 20ft container café, Makerspace pod, and expo pavilion layouts. Added live facade area calculation and PNG snapshot export.",
        "Tested on Chrome WebGPU and Firefox WebGL2 fallback—both hold 60fps during face extrusion.",
      ]),
      reviewStatus: "APPROVED",
      authorId: reviewer.id,
      createdAt: hoursAgo(26),
      projects: { create: [{ projectId: hackathon.id }] },
    },
  });

  await db.post.create({
    data: {
      title: "Self-editable CMS roles for roastery staff",
      content: makeLexicalDoc([
        "Shipped the Payload CMS product & stock workflow on Neon Postgres. Store owners can now update prices, roast dates, and tasting notes in under 30 seconds without touching code.",
      ]),
      reviewStatus: "SHIPPED",
      authorId: lead.id,
      createdAt: hoursAgo(50),
      projects: { create: [{ projectId: clientShop.id }] },
    },
  });

  await db.comment.createMany({
    data: [
      {
        postId: post1.id,
        authorId: reviewer.id,
        content: makeLexicalDoc([
          "Yes—collapse the raw tx hash under an expandable 'Verification Proof' drawer. Keep the green Verified badge + student name + institution front and center.",
        ]),
        createdAt: hoursAgo(1),
      },
      {
        postId: post2.id,
        authorId: client.id,
        content: makeLexicalDoc([
          "Love the layout! Small tweak: can we show Whole Bean vs Espresso Grind clearly right next to the bag weight before hitting Add to Cart?",
        ]),
        createdAt: hoursAgo(7),
      },
      {
        postId: post3.id,
        authorId: lead.id,
        content: makeLexicalDoc([
          "Looks clean! Exporting layout JSON + PNG snapshot works nicely for sharing booth concepts with the campus committee.",
        ]),
        createdAt: hoursAgo(20),
      },
    ],
  });

  await db.reaction.createMany({
    data: [
      { postId: post1.id, userId: reviewer.id, type: "🔥" },
      { postId: post3.id, userId: lead.id, type: "🚀" },
      { postId: post3.id, userId: client.id, type: "👏" },
    ],
  });

  return { seeded: true as const };
}
