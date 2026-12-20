import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateId, readDbAsync, writeDbAsync } from "@/lib/db";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeDrafts = searchParams.get("all") === "1";
  const db = await readDbAsync();

  let allowDrafts = false;
  if (includeDrafts) {
    const user = await getSessionUser();
    allowDrafts = user?.role === "super_admin";
  }

  const blogPosts = allowDrafts
    ? db.blogPosts
    : db.blogPosts.filter((p) => p.published);
  const customerStories = allowDrafts
    ? db.customerStories
    : db.customerStories.filter((s) => s.published);

  return NextResponse.json({ blogPosts, customerStories });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "super_admin") {
    return NextResponse.json({ error: "Super-admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const db = await readDbAsync();
    const now = new Date().toISOString();

    if (body.type === "blog") {
      const title = String(body.title || "").trim();
      const excerpt = String(body.excerpt || "").trim();
      const contentBody = String(body.body || "").trim();
      const category = String(body.category || "Guides").trim();
      if (!title || !contentBody) {
        return NextResponse.json({ error: "Title and body are required." }, { status: 400 });
      }
      const post = {
        id: generateId("blg"),
        slug: slugify(title) || generateId("post"),
        title,
        excerpt: excerpt || contentBody.slice(0, 140),
        body: contentBody,
        category,
        published: body.published !== false,
        createdAt: now,
      };
      db.blogPosts.unshift(post);
      await writeDbAsync(db);
      return NextResponse.json({ post }, { status: 201 });
    }

    if (body.type === "story") {
      const companyName = String(body.companyName || "").trim();
      const headline = String(body.headline || "").trim();
      const summary = String(body.summary || "").trim();
      const contentBody = String(body.body || "").trim();
      const industry = String(body.industry || "E-Commerce").trim();
      if (!companyName || !headline) {
        return NextResponse.json({ error: "Company name and headline are required." }, { status: 400 });
      }
      const story = {
        id: generateId("sty"),
        slug: slugify(`${companyName}-${headline}`) || generateId("story"),
        companyName,
        industry,
        headline,
        summary: summary || contentBody.slice(0, 140),
        body: contentBody,
        published: body.published !== false,
        createdAt: now,
      };
      db.customerStories.unshift(story);
      await writeDbAsync(db);
      return NextResponse.json({ story }, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid content type." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "super_admin") {
    return NextResponse.json({ error: "Super-admin access required." }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const id = searchParams.get("id");
  const db = await readDbAsync();
  if (type === "blog") {
    db.blogPosts = db.blogPosts.filter((p) => p.id !== id);
  } else if (type === "story") {
    db.customerStories = db.customerStories.filter((s) => s.id !== id);
  }
  await writeDbAsync(db);
  return NextResponse.json({ ok: true });
}
