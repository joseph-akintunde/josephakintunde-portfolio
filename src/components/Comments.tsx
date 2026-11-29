import { useState, type FormEvent } from "react";
import { check, LIMITS, type Comment } from "../lib/comments";

// "Leave a Comment", the part in the browser (React). The page arrives with the latest comments from
// the database already in it. Posting sends the message to the Node.js server
// (src/pages/api/comments.ts), which saves it in MongoDB and sends it back, and it appears at the
// top of the list.

type Props = {
  initial: Comment[];
  /** False when the server couldn't read the database for this page. */
  available: boolean;
};

const FAILED = "Your comment couldn't be posted. Please try again.";

// One fixed time zone, so the server and the browser print the same date.
const date = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "America/New_York",
});

export default function Comments({ initial, available }: Props) {
  const [comments, setComments] = useState(initial);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const checked = check({ name, message });
    if ("error" in checked) return setStatus(checked.error);

    const website = new FormData(event.currentTarget).get("website");
    setSending(true);
    setStatus("");
    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...checked, website }),
      });
      const body = await response.json().catch(() => ({}));
      if (response.ok && body.comment) {
        setComments((list) => [body.comment, ...list]);
        setMessage("");
        setStatus("Thanks! Your comment is posted.");
      } else {
        setStatus(body.error ?? FAILED);
      }
    } catch {
      setStatus(FAILED);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <form className="comment-form" onSubmit={submit}>
        <label>
          <span>name</span>
          <input
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={LIMITS.name}
            autoComplete="name"
            required
          />
        </label>
        <label>
          <span>message</span>
          <textarea
            name="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={LIMITS.message}
            rows={3}
            required
          />
        </label>
        {/* Hidden from people: see the "website" check in src/pages/api/comments.ts. */}
        <div className="trap" aria-hidden="true">
          <label>
            website <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <div className="form-foot">
          <button type="submit" disabled={sending}>
            {sending ? "posting…" : "post comment"}
          </button>
          <span className="count">
            {message.length}/{LIMITS.message}
          </span>
        </div>
        <p className="status" role="status">
          {status}
        </p>
      </form>

      {comments.length > 0 ? (
        <ul className="comment-list">
          {comments.map((c) => (
            <li key={c.id}>
              <p>
                <span className="name">{c.name}</span>
                <span className="when"> · {date.format(c.at).toLowerCase()}</span>
              </p>
              <p className="message">{c.message}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">{available ? "no comments yet. be the first." : "comments aren't available right now."}</p>
      )}
    </>
  );
}
