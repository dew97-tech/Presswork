"use client";

import { deletePost } from "@/app/lib/admin-actions";
import { AlertDialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { Trash } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";

export default function DeletePostButton({
  postId,
  postTitle,
}: {
  postId: string;
  postTitle: string;
}) {
  const { toast } = useToast();
  const router = useRouter();

  const handleDelete = async () => {
    const result = await deletePost(postId);

    if (result.ok) {
      toast({
        variant: "success",
        label: "Post deleted",
        title: postTitle,
      });
      router.refresh();
      return;
    }

    toast({
      variant: "error",
      label: "Delete failed",
      title: result.error ?? "Could not delete the post.",
    });
  };

  return (
    <AlertDialog
      danger
      title="Delete this post?"
      description={`"${postTitle}" is removed from the blog and the admin. This cannot be undone.`}
      confirmLabel="Delete post"
      cancelLabel="Keep post"
      onConfirm={handleDelete}
      trigger={
        <button
          type="button"
          aria-label={`Delete ${postTitle}`}
          title="Delete post"
          className="btn btn-icon hover:text-danger"
        >
          <Trash size={18} aria-hidden="true" />
        </button>
      }
    />
  );
}
