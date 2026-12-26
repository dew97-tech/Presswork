#!/bin/sh
# Runs before "next build" on Vercel. Content changes happen only in a
# production build whose commit message carries one of these tags.
case "$VERCEL_ENV:$VERCEL_GIT_COMMIT_MESSAGE" in
  production:*"[import-drafts]"*) node scripts/import-articles.mjs --draft ;;
  production:*"[release-articles]"*) node scripts/release-articles.mjs --publish ;;
esac
