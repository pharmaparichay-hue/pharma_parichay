import { requireAdmin } from "@/lib/auth";
import { listBlogs } from "@/lib/blogs";
import { AdminBlogsClient } from "@/components/pp/admin-blogs-client";

export const metadata = { title: "Blogs" };
export const dynamic = "force-dynamic";

export default async function AdminBlogsPage() {
  await requireAdmin();
  const blogs = await listBlogs({ status: "all", limit: 100 });
  return <AdminBlogsClient initialBlogs={blogs} />;
}
