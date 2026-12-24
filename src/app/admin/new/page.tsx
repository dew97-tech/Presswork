import { requireAdminSession } from "@/app/lib/admin-auth";
import PostForm from "@/app/ui/post-form";

export default async function NewPostPage() {
  await requireAdminSession();

  return (
    <div className="w-full">
      <PostForm />
    </div>
  );
}
