import prisma from "@/app/lib/prisma";
import { cache } from "react";

function queryPostIndex() {
  return prisma.post.findMany({
    where: { published: true },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      date: true,
      publishedAt: true,
      updatedAt: true,
      readTime: true,
      tags: true,
    },
  });
}

let buildIndex: ReturnType<typeof queryPostIndex> | undefined;

/**
 * Every published post without its content. A build renders all pages from one
 * read; at runtime each request reads again, so edits show up at once.
 */
export const getPostIndex = cache(async () => {
  if (process.env.NEXT_PHASE !== "phase-production-build") {
    return queryPostIndex();
  }

  buildIndex ??= queryPostIndex();
  try {
    return await buildIndex;
  } catch (error) {
    buildIndex = undefined;
    throw error;
  }
});
