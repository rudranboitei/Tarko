"use server";
import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { z } from "zod";
import { normalise, parseBulk } from "@/lib/bulk";
import { allRows } from "@/lib/server/all-rows";
import { deleteAccount } from "@/lib/server/accounts";
import { getViewer } from "@/lib/server/viewer";
import { forget } from "@/lib/server/memo";
import { hasOdiaColumn } from "@/lib/server/odia-column";
import { db, must } from "@/lib/supabase/admin";

export type ActionFeedback = { ok: boolean; message: string } | null;

/** Server actions are public endpoints, so every one checks the role itself. */
async function requireAdmin() {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) notFound();
  return viewer;
}

const Id = z.coerce.number().int().positive();
const User = z.uuid();
const text = (max: number) => z.string().trim().min(1).max(max);

const QuestionForm = z.object({
  question: text(300),
  answer: text(120),
  wrong1: text(120),
  wrong2: text(120),
  wrong3: text(120),
  explanation: text(700),
  fun_fact: text(300),
  source: z.url({ protocol: /^https$/ }),
  level: z.enum(["Easy", "Medium", "Hard"]),
  art: z.enum(["temple", "water", "hills", "dam", "history", "news", "culture"]),
});

const done = () => {
  forget();
  revalidatePath("/admin");
};

const fail = (error: unknown): ActionFeedback => ({
  ok: false,
  message: error instanceof z.ZodError ? error.issues[0]?.message ?? "Check the highlighted fields." : (error as Error).message || "Something went wrong.",
});

export async function saveQuestion(_prev: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  await requireAdmin();
  try {
    const data = QuestionForm.parse(Object.fromEntries(form));
    const { wrong1, wrong2, wrong3, ...rest } = data;
    const wrong = [wrong1, wrong2, wrong3];
    if (new Set([data.answer, ...wrong].map((s) => s.toLowerCase())).size !== 4) {
      return { ok: false, message: "All four answer options must be different." };
    }
    const id = form.get("id");
    if (id) {
      const questionId = Id.parse(id);
      const before = must(await db().from("questions").select("*").eq("id", questionId).single());
      // Changed English means the saved Odia text no longer matches.
      const stale =
        before && "odia" in before && (before.question !== rest.question || before.answer !== rest.answer || before.wrong.join("\n") !== wrong.join("\n"));
      must(await db().from("questions").update({ ...rest, wrong, ...(stale ? { odia: null } : {}) }).eq("id", questionId));
      must(await db().rpc("recalc_scores", { p_question: questionId }));
      done();
      return { ok: true, message: `Saved question #${questionId}.` };
    }
    must(await db().from("questions").insert({ ...rest, wrong, origin: "admin" }));
    done();
    return { ok: true, message: "Added new question to the bank." };
  } catch (error) {
    return fail(error);
  }
}

export async function setStatus(_prev: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  await requireAdmin();
  try {
    const id = Id.parse(form.get("id"));
    const status = z.enum(["approved", "hidden"]).parse(form.get("status"));
    must(await db().from("questions").update({ status }).eq("id", id));
    // Restoring or hiding from reports clears old reports when approved.
    if (status === "approved") must(await db().from("reports").delete().eq("question_id", id));
    must(await db().rpc("recalc_scores", { p_question: id }));
    done();
    return { ok: true, message: status === "hidden" ? `Question #${id} hidden.` : `Question #${id} restored.` };
  } catch (error) {
    return fail(error);
  }
}

export async function dismissQuestionReports(_prev: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  await requireAdmin();
  try {
    const id = Id.parse(form.get("id"));
    must(await db().from("reports").delete().eq("kind", "question").eq("question_id", id));
    done();
    return { ok: true, message: `Dismissed reports for question #${id}.` };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteQuestion(_prev: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  await requireAdmin();
  try {
    const id = Id.parse(form.get("id"));
    // Hide and recount first, so scores are right once the row and its answers are gone.
    must(await db().from("questions").update({ status: "hidden" }).eq("id", id));
    must(await db().rpc("recalc_scores", { p_question: id }));
    must(await db().from("questions").delete().eq("id", id));
    done();
    return { ok: true, message: `Deleted question #${id}.` };
  } catch (error) {
    return fail(error);
  }
}

export async function moderateUser(_prev: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  const admin = await requireAdmin();
  try {
    const id = User.parse(form.get("user"));
    const what = z.enum(["block", "unblock", "name", "photo", "delete", "dismiss"]).parse(form.get("what"));
    if ((what === "delete" || what === "block") && id === admin.id) {
      return { ok: false, message: "You cannot block or delete yourself." };
    }
    if (what === "delete") await deleteAccount(id);
    else if (what === "block" || what === "unblock") {
      must(await db().from("profiles").update({ blocked: what === "block" }).eq("id", id));
    } else if (what === "name") {
      must(await db().from("profiles").update({ name: null }).eq("id", id));
      must(await db().from("reports").delete().eq("target_user", id).eq("kind", "name"));
    } else if (what === "photo") {
      const row = must(await db().from("profiles").select("photo_path").eq("id", id).single());
      if (row?.photo_path) await db().storage.from("avatars").remove([row.photo_path]);
      must(await db().from("profiles").update({ photo_path: null }).eq("id", id));
      must(await db().from("reports").delete().eq("target_user", id).eq("kind", "photo"));
    } else {
      must(await db().from("reports").delete().eq("target_user", id));
    }
    done();
    const labels: Record<typeof what, string> = {
      block: "User blocked.",
      unblock: "User unblocked.",
      name: "User name removed.",
      photo: "User photo removed.",
      delete: "User account deleted.",
      dismiss: "Report dismissed.",
    };
    return { ok: true, message: labels[what] };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteChallenge(_prev: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  await requireAdmin();
  try {
    must(await db().from("challenges").delete().eq("id", z.uuid().parse(form.get("id"))));
    revalidatePath("/");
    revalidatePath("/challenges");
    done();
    return { ok: true, message: "Challenge deleted." };
  } catch (error) {
    return fail(error);
  }
}

export type BulkResult = { added: number; skipped: number; error?: string };

export async function addBulk(text: string, level: string, art: string): Promise<BulkResult> {
  await requireAdmin();
  const fallback = { level: QuestionForm.shape.level.parse(level), art: QuestionForm.shape.art.parse(art) };
  const { good } = parseBulk(z.string().max(200_000).parse(text), fallback);
  if (!good.length) return { added: 0, skipped: 0, error: "Nothing to add." };
  const withOdia = good.some((q) => q.odia);
  if (withOdia && !(await hasOdiaColumn()))
    return { added: 0, skipped: 0, error: "To save Odia lines, run supabase/odia.sql once in Supabase. Or remove the O lines." };

  const existing = await allRows<{ question: string }>((from, to) => db().from("questions").select("question").order("id").range(from, to));
  const known = new Set(existing.map((q) => normalise(q.question)));
  const fresh = good.filter((q) => !known.has(normalise(q.question)));
  let added = 0;
  if (fresh.length) {
    const { data, error } = await db()
      .from("questions")
      .upsert(
        fresh.map((q) => ({
          level: q.level,
          art: q.art,
          question: q.question,
          answer: q.answer,
          wrong: q.wrong,
          explanation: q.explanation,
          fun_fact: q.funFact,
          source: q.source,
          origin: "admin",
          ...(withOdia ? { odia: q.odia ?? null } : {}),
        })),
        { onConflict: "question", ignoreDuplicates: true },
      )
      .select("id");
    if (error) return { added: 0, skipped: 0, error: "Could not save. Nothing was added; try again." };
    added = data.length;
  }
  done();
  return { added, skipped: good.length - added };
}
