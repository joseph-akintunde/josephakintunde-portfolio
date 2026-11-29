import type { APIRoute } from "astro";
import { check } from "../../lib/comments";
import { addComment, listComments } from "../../lib/mongodb";

// "Leave a Comment", the Node.js server side. GET lists the newest comments. POST checks a new
// one, saves it in MongoDB, and returns it; the Favorites page then shows it at the top of the list,
// and every later visit to the page gets it from the database.
export const prerender = false;

const UNAVAILABLE = "Comments aren't available right now. Please try again later.";

export const GET: APIRoute = async () => {
  const comments = await listComments();
  return comments ? answer({ comments }) : answer({ error: UNAVAILABLE }, 503);
};

export const POST: APIRoute = async ({ request }) => {
  let fields: Record<string, unknown>;
  try {
    fields = await request.json();
  } catch {
    return answer({ error: "That message couldn't be read. Please try again." }, 400);
  }

  // A field people never see (it's hidden on the page). Spam bots fill in every field they find.
  if (fields.website) return answer({ error: "That message couldn't be sent." }, 400);

  const checked = check(fields);
  if ("error" in checked) return answer(checked, 400);

  try {
    return answer({ comment: await addComment(checked.name, checked.message) }, 201);
  } catch (error) {
    console.error("Couldn't save a comment:", error);
    return answer({ error: UNAVAILABLE }, 503);
  }
};

function answer(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
