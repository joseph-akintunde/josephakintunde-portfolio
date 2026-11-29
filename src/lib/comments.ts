// "Leave a Comment" on the Favorites page: what a comment is, and the rules for one. Shared by the
// browser (src/components/Comments.tsx) and the server (src/pages/api/comments.ts), so both check
// the same limits. Nothing here touches the database; that's src/lib/mongodb.ts.

export type Comment = { id: string; name: string; message: string; at: number };

export const LIMITS = { name: 40, message: 500 };

/** The trimmed name and message, or a reason the visitor can read. */
export function check(input: { name?: unknown; message?: unknown }): { name: string; message: string } | { error: string } {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  // Up to one blank line between paragraphs, so nobody can post a wall of empty lines.
  const message = typeof input.message === "string" ? input.message.trim().replace(/\n{3,}/g, "\n\n") : "";
  if (!name || !message) return { error: "Please add your name and a message." };
  if (name.length > LIMITS.name) return { error: `Names can be up to ${LIMITS.name} characters.` };
  if (message.length > LIMITS.message) return { error: `Messages can be up to ${LIMITS.message} characters.` };
  return { name, message };
}
