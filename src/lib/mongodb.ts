import { MongoClient, type Collection, type ObjectId } from "mongodb";
import { attachDatabasePool } from "@vercel/functions";
import type { Comment } from "./comments";

// The comments, kept in MongoDB Atlas. Atlas is connected to the Vercel project through the
// Marketplace, which adds MONGODB_URI. Production and preview deployments share that one cluster,
// so each uses its own database: testing a preview never touches the real comments.
//
// Server only: the browser never sees MONGODB_URI or talks to the database.

type Stored = { name: string; message: string; createdAt: Date };

/** How many comments the page shows, newest first. */
const SHOWN = 100;

let client: MongoClient | undefined;

/** The comments collection, or null when no database is connected (local development). */
function collection(): Collection<Stored> | null {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  if (!client) {
    client = new MongoClient(uri);
    // Lets Vercel close idle connections while the function is suspended, so they don't pile up.
    attachDatabasePool(client);
  }
  const database = process.env.VERCEL_ENV === "production" ? "portfolio" : "portfolio-preview";
  return client.db(database).collection<Stored>("comments");
}

/** The newest comments first; null when there's no database or it can't be reached. */
export async function listComments(): Promise<Comment[] | null> {
  const comments = collection();
  if (!comments) return null;
  try {
    const stored = await comments.find().sort({ createdAt: -1 }).limit(SHOWN).toArray();
    return stored.map(toComment);
  } catch (error) {
    console.error("Couldn't read comments:", error);
    return null;
  }
}

/** Saves a comment that has already passed check(), and returns it as the page shows it. */
export async function addComment(name: string, message: string): Promise<Comment> {
  const comments = collection();
  if (!comments) throw new Error("MONGODB_URI is not set");
  const stored = { name, message, createdAt: new Date() };
  const { insertedId } = await comments.insertOne(stored);
  return toComment({ _id: insertedId, ...stored });
}

function toComment({ _id, name, message, createdAt }: Stored & { _id: ObjectId }): Comment {
  return { id: _id.toHexString(), name, message, at: createdAt.getTime() };
}
