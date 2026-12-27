import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminForm } from "@/components/admin-ui";
import { Avatar } from "@/components/avatar";
import { BulkAdd } from "@/components/bulk-add";
import { SubmitButton } from "@/components/confirm-button";
import { Pending } from "@/components/pending";
import { Disclosure } from "@/components/shared/disclosure";
import { Go } from "@/components/shared/go";
import { Shell } from "@/components/shared/page";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { chipClass, chipRow } from "@/components/ui/chip";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { photoUrl } from "@/lib/env";
import type { QuestionRow } from "@/lib/server/questions";
import { getViewer } from "@/lib/server/viewer";
import { db, must } from "@/lib/supabase/admin";
import {
  deleteChallenge,
  deleteQuestion,
  dismissQuestionReports,
  moderateUser,
  saveQuestion,
  setStatus,
} from "./actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 30;
const LEVELS = ["Easy", "Medium", "Hard"] as const;
const ARTS = ["history", "temple", "culture", "water", "hills", "dam", "news"] as const;

const istTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

const GRID = "grid items-start gap-3 md:grid-cols-2";
const META = "flex flex-wrap items-center gap-1.5";
const ACTIONS = "flex flex-wrap items-center gap-2";
const HEAD = "flex items-center gap-3";
const WHO = "flex min-w-0 flex-1 flex-col break-words";
const MUTED = "text-sm text-muted-foreground";

function Pager({ from, shown, total, prev, next }: { from: number; shown: number; total: number; prev: string | null; next: string }) {
  const look = buttonVariants({ variant: "white", size: "sm" });
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <small className={MUTED}>
        Showing {from + 1}–{Math.min(from + shown, total)} of {total}
      </small>
      <div className={ACTIONS}>
        {prev && (
          <Link href={prev} className={look}>
            Previous
          </Link>
        )}
        {from + shown < total && (
          <Link href={next} className={look}>
            Next
          </Link>
        )}
      </div>
    </div>
  );
}

function QuestionForm({ q }: { q?: QuestionRow }) {
  return (
    <AdminForm action={saveQuestion} className="flex flex-col gap-3">
      {q && <input type="hidden" name="id" value={q.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Question" className="sm:col-span-2">
          <Input name="question" defaultValue={q?.question} maxLength={300} required />
        </Field>
        <Field label="Correct answer">
          <Input name="answer" defaultValue={q?.answer} maxLength={120} required />
        </Field>
        <Field label="Wrong option 1">
          <Input name="wrong1" defaultValue={q?.wrong[0]} maxLength={120} required />
        </Field>
        <Field label="Wrong option 2">
          <Input name="wrong2" defaultValue={q?.wrong[1]} maxLength={120} required />
        </Field>
        <Field label="Wrong option 3">
          <Input name="wrong3" defaultValue={q?.wrong[2]} maxLength={120} required />
        </Field>
        <Field label="Explanation">
          <Textarea name="explanation" rows={3} defaultValue={q?.explanation} maxLength={700} required />
        </Field>
        <Field label="Fun fact">
          <Textarea name="fun_fact" rows={3} defaultValue={q?.fun_fact} maxLength={300} required />
        </Field>
        <Field label="Source link (https)" className="sm:col-span-2">
          <Input name="source" type="url" defaultValue={q?.source} required />
        </Field>
        <Field label="Level">
          <Select name="level" aria-label="Level" defaultValue={q?.level ?? "Easy"}>
            {LEVELS.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </Select>
        </Field>
        <Field label="Topic art">
          <Select name="art" aria-label="Topic art" defaultValue={q?.art ?? "history"}>
            {ARTS.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </Select>
        </Field>
      </div>
      {q?.odia && (
        <Alert lang="or">
          <b>Odia:</b> {q.odia.question} — {q.odia.answer}
        </Alert>
      )}
      <div className={ACTIONS}>
        <SubmitButton primary>{q ? "Save changes" : "Add question"}</SubmitButton>
      </div>
    </AdminForm>
  );
}

export default async function Page({ searchParams }: PageProps<"/admin">) {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) notFound();
  const query = await searchParams;
  const tab = String(query.tab ?? (query.q !== undefined ? "questions" : "reports"));
  const search = String(query.q ?? "").slice(0, 80);
  const statusFilter = String(query.status ?? "all");
  const levelFilter = String(query.level ?? "all");
  const userFilter = String(query.uf ?? "all");
  const person = String(query.user ?? "").slice(0, 40);
  const page = Math.max(1, Number(query.p) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  // Overview KPI counts
  const [reportsCount, questionsCount, hiddenCount, usersCount, blockedCount, openBattlesCount] = await Promise.all([
    db().from("reports").select("*", { count: "exact", head: true }).then((r) => r.count ?? 0),
    db().from("questions").select("*", { count: "exact", head: true }).then((r) => r.count ?? 0),
    db().from("questions").select("*", { count: "exact", head: true }).eq("status", "hidden").then((r) => r.count ?? 0),
    db().from("profiles").select("*", { count: "exact", head: true }).then((r) => r.count ?? 0),
    db().from("profiles").select("*", { count: "exact", head: true }).eq("blocked", true).then((r) => r.count ?? 0),
    db().from("challenges").select("*", { count: "exact", head: true }).is("finalized_at", null).then((r) => r.count ?? 0),
  ]);

  let find = db().from("questions").select("*", { count: "exact" }).order("id", { ascending: false }).range(from, to);
  const number = /^#?(\d{1,12})$/.exec(search)?.[1];
  if (number) find = find.eq("id", Number(number));
  else if (search) find = find.ilike("question", `%${search.replace(/[%_\\]/g, "")}%`);
  if (statusFilter === "approved" || statusFilter === "hidden") find = find.eq("status", statusFilter);
  if (LEVELS.includes(levelFilter as (typeof LEVELS)[number])) find = find.eq("level", levelFilter);

  let people = db()
    .from("profiles")
    .select("id, name, district, photo_path, blocked, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);
  if (person) people = people.ilike("name", `%${person.replace(/[%_\\]/g, "")}%`);
  if (userFilter === "blocked") people = people.eq("blocked", true);

  const [questionsRes, usersRes, reports, challenges] = await Promise.all([
    tab === "questions" ? find : Promise.resolve({ data: [] as QuestionRow[], count: 0, error: null }),
    tab === "users" ? people : Promise.resolve({ data: [], count: 0, error: null }),
    tab === "reports" ? db().from("reports").select("*").order("id", { ascending: false }).limit(50).then((r) => must(r) ?? []) : [],
    tab === "challenges"
      ? db()
          .from("challenges")
          .select("id, challenger, opponent, days, starts_on, ends_on, finalized_at")
          .order("created_at", { ascending: false })
          .limit(50)
          .then((r) => must(r) ?? [])
      : [],
  ]);

  const questions = (questionsRes.error ? must(questionsRes) : questionsRes.data ?? []) as QuestionRow[];
  const questionsMatched = questionsRes.count ?? questions.length;
  const users = usersRes.error ? must(usersRes)! : usersRes.data ?? [];
  const usersMatched = usersRes.count ?? users.length;

  const targetUserIds = [...new Set(reports.flatMap((r) => (r.target_user ? [r.target_user as string] : [])))];
  const reportedQuestionIds = [...new Set(reports.flatMap((r) => (r.question_id ? [r.question_id as number] : [])))];
  const [reportedUsers, reportedQuestions] = await Promise.all([
    targetUserIds.length ? must(await db().from("profiles").select("id, name, district, photo_path, blocked").in("id", targetUserIds)) ?? [] : [],
    reportedQuestionIds.length ? must(await db().from("questions").select("id, question, status, level, art").in("id", reportedQuestionIds)) ?? [] : [],
  ]);

  const TABS: [string, string][] = [
    ["reports", reportsCount ? `Reports (${reportsCount})` : "Reports"],
    ["questions", `Questions (${questionsCount})`],
    ["add", "Add question"],
    ["bulk", "Bulk add"],
    ["users", `Users (${usersCount})`],
    ["challenges", "Challenges"],
  ];

  const qLink = (overrides: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    p.set("tab", "questions");
    if (search) p.set("q", search);
    if (statusFilter !== "all") p.set("status", statusFilter);
    if (levelFilter !== "all") p.set("level", levelFilter);
    for (const [k, v] of Object.entries(overrides)) {
      if (v === undefined || v === "" || v === "all") p.delete(k);
      else p.set(k, String(v));
    }
    return `/admin?${p.toString()}`;
  };

  const uLink = (overrides: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    p.set("tab", "users");
    if (person) p.set("user", person);
    if (userFilter !== "all") p.set("uf", userFilter);
    for (const [k, v] of Object.entries(overrides)) {
      if (v === undefined || v === "" || v === "all") p.delete(k);
      else p.set(k, String(v));
    }
    return `/admin?${p.toString()}`;
  };

  const kpis = [
    { href: "/admin?tab=reports", value: reportsCount, label: "Open reports", note: reportsCount > 0 ? "Needs review" : "All clear", tone: reportsCount > 0 ? "bg-destructive-soft" : "bg-card" },
    { href: "/admin?tab=questions", value: questionsCount, label: "Questions in bank", note: `${hiddenCount} hidden`, tone: "bg-card" },
    { href: "/admin?tab=users", value: usersCount, label: "Players", note: `${blockedCount} blocked`, tone: "bg-card" },
    { href: "/admin?tab=challenges", value: openBattlesCount, label: "Active battles", note: "View all", tone: "bg-ink text-white" },
  ];

  return (
    <Shell
      wide
      sticker="bolt"
      title="Admin"
      sub={viewer.email}
      action={
        <Go href="/me" className={buttonVariants({ variant: "white", size: "sm" })}>
          My profile
        </Go>
      }
    >
      <section className="grid grid-cols-2 gap-2 lg:grid-cols-4" aria-label="Overview">
        {kpis.map((k) => (
          <Link key={k.label} href={k.href} className={cn("flex flex-col rounded-3xl p-4 transition hover:-translate-y-0.5", k.tone)}>
            <b className="text-4xl leading-tight font-semibold tabular-nums">{k.value}</b>
            <span className="font-medium">{k.label}</span>
            <small className="text-xs opacity-60">{k.note}</small>
          </Link>
        ))}
      </section>

      <nav className={chipRow} aria-label="Admin sections">
        {TABS.map(([id, label]) => (
          <Link key={id} href={`/admin?tab=${id}`} className={chipClass} aria-current={tab === id ? "page" : undefined}>
            {label}
            <Pending />
          </Link>
        ))}
      </nav>

      {tab === "bulk" && (
        <BulkAdd />
      )}

      {tab === "reports" && (
        <section className={GRID}>
          {!reports.length && <p className={MUTED}>No reports to review.</p>}
          {reports.map((r) => {
            if (r.kind === "question") {
              const rq = reportedQuestions.find((q) => q.id === r.question_id);
              return (
                <Card key={r.id}>
                  <div className={META}>
                    <Badge variant="destructive">Question #{r.question_id}</Badge>
                    {rq && <Badge variant={rq.status === "hidden" ? "destructive" : "success"}>{rq.status}</Badge>}
                    <Badge variant="glass">{istTime(r.created_at)}</Badge>
                  </div>
                  <p>{rq?.question ?? `Question #${r.question_id}`}</p>
                  <div className={ACTIONS}>
                    <Link href={`/admin?tab=questions&q=${r.question_id}`} className={buttonVariants({ variant: "glass", size: "sm" })}>
                      Edit #{r.question_id}
                    </Link>
                    {rq && (
                      <AdminForm action={setStatus}>
                        <input type="hidden" name="id" value={r.question_id} />
                        <input type="hidden" name="status" value={rq.status === "hidden" ? "approved" : "hidden"} />
                        <SubmitButton>{rq.status === "hidden" ? "Restore" : "Hide question"}</SubmitButton>
                      </AdminForm>
                    )}
                    {rq && (
                      <AdminForm action={deleteQuestion}>
                        <input type="hidden" name="id" value={r.question_id} />
                        <SubmitButton confirm>Delete</SubmitButton>
                      </AdminForm>
                    )}
                    <AdminForm action={dismissQuestionReports}>
                      <input type="hidden" name="id" value={r.question_id} />
                      <SubmitButton>Dismiss</SubmitButton>
                    </AdminForm>
                  </div>
                </Card>
              );
            }
            const ru = reportedUsers.find((u) => u.id === r.target_user);
            return (
              <Card key={r.id}>
                <div className={HEAD}>
                  <Avatar seed={r.target_user} photo={photoUrl(ru?.photo_path)} />
                  <div className={WHO}>
                    <b>{ru?.name ?? r.target_user}</b>
                    <small className={MUTED}>
                      {ru?.district ?? "No district"} · {r.kind} reported · {istTime(r.created_at)}
                    </small>
                  </div>
                  {ru?.blocked && <Badge variant="destructive">Blocked</Badge>}
                </div>
                <AdminForm action={moderateUser} className={ACTIONS}>
                  <input type="hidden" name="user" value={r.target_user} />
                  <SubmitButton name="what" value={r.kind} danger>
                    Remove {r.kind}
                  </SubmitButton>
                  {ru && !ru.blocked && (
                    <SubmitButton name="what" value="block" confirm>
                      Block user
                    </SubmitButton>
                  )}
                  <SubmitButton name="what" value="dismiss">
                    Dismiss
                  </SubmitButton>
                </AdminForm>
              </Card>
            );
          })}
        </section>
      )}

      {tab === "challenges" && (
        <>
          {!challenges.length && <p className={MUTED}>No challenges yet.</p>}
          <section className={GRID}>
            {challenges.map((c) => (
              <Card key={c.id}>
                <div className={META}>
                  <Badge variant={c.finalized_at ? "glass" : "success"}>{c.finalized_at ? "Ended" : "Open"}</Badge>
                  <Badge variant="glass">{c.days} days</Badge>
                </div>
                <b className="text-lg font-semibold">
                  <Go href={`/challenges/${c.id}`}>
                    {c.challenger} vs {c.opponent}
                  </Go>
                </b>
                <small className={MUTED}>
                  {c.starts_on} to {c.ends_on}
                </small>
                <div className={ACTIONS}>
                  <Go href={`/challenges/${c.id}`} className={buttonVariants({ variant: "glass", size: "sm" })}>
                    View battle
                  </Go>
                  <AdminForm action={deleteChallenge}>
                    <input type="hidden" name="id" value={c.id} />
                    <SubmitButton confirm>Delete challenge</SubmitButton>
                  </AdminForm>
                </div>
              </Card>
            ))}
          </section>
        </>
      )}

      {tab === "add" && (
        <Card>
          <QuestionForm />
        </Card>
      )}

      {tab === "questions" && (
        <>
          <Form action="/admin" className="flex gap-2">
            <input type="hidden" name="tab" value="questions" />
            {statusFilter !== "all" && <input type="hidden" name="status" value={statusFilter} />}
            {levelFilter !== "all" && <input type="hidden" name="level" value={levelFilter} />}
            <Input className="bg-card" name="q" defaultValue={search} placeholder="Search by words or #id" aria-label="Search questions" />
            <SubmitButton primary>Search</SubmitButton>
          </Form>
          <div className="flex flex-wrap gap-2" aria-label="Question filters">
            {(
              [
                ["all", "All statuses"],
                ["approved", "Approved"],
                ["hidden", "Hidden"],
              ] as const
            ).map(([val, label]) => (
              <Link key={val} href={qLink({ status: val, p: undefined })} className={chipClass} aria-current={statusFilter === val ? "page" : undefined}>
                {label}
              </Link>
            ))}
            {(["all", ...LEVELS] as const).map((val) => (
              <Link key={val} href={qLink({ level: val, p: undefined })} className={chipClass} aria-current={levelFilter === val ? "page" : undefined}>
                {val === "all" ? "All levels" : val}
              </Link>
            ))}
          </div>
          {!questions.length && <p className={MUTED}>No matching questions found.</p>}
          {questions.map((q) => (
            <Disclosure
              key={q.id}
              open={Boolean(number)}
              summary={
                <>
                  <b>
                    #{q.id} {q.question}
                  </b>
                  <span className={META}>
                    <Badge variant={q.status === "hidden" ? "destructive" : "success"}>{q.status}</Badge>
                    <Badge variant="glass">{q.level}</Badge>
                    <Badge variant="glass">{q.art}</Badge>
                    <Badge variant="glass">{q.origin}</Badge>
                    {q.odia && <Badge>Odia</Badge>}
                  </span>
                </>
              }
            >
              <QuestionForm q={q} />
              <div className={ACTIONS}>
                <AdminForm action={setStatus}>
                  <input type="hidden" name="id" value={q.id} />
                  <input type="hidden" name="status" value={q.status === "hidden" ? "approved" : "hidden"} />
                  <SubmitButton>{q.status === "hidden" ? "Restore question" : "Hide question"}</SubmitButton>
                </AdminForm>
                <AdminForm action={deleteQuestion}>
                  <input type="hidden" name="id" value={q.id} />
                  <SubmitButton confirm>Delete question</SubmitButton>
                </AdminForm>
              </div>
            </Disclosure>
          ))}
          {questionsMatched > PAGE_SIZE && (
            <Pager from={from} shown={questions.length} total={questionsMatched} prev={page > 1 ? qLink({ p: page - 1 }) : null} next={qLink({ p: page + 1 })} />
          )}
        </>
      )}

      {tab === "users" && (
        <>
          <Form action="/admin" className="flex gap-2">
            <input type="hidden" name="tab" value="users" />
            {userFilter !== "all" && <input type="hidden" name="uf" value={userFilter} />}
            <Input className="bg-card" name="user" defaultValue={person} placeholder="Search by player name" aria-label="Search users" />
            <SubmitButton primary>Search</SubmitButton>
          </Form>
          <div className="flex flex-wrap gap-2" aria-label="User filters">
            <Link href={uLink({ uf: "all", p: undefined })} className={chipClass} aria-current={userFilter === "all" ? "page" : undefined}>
              All players
            </Link>
            <Link href={uLink({ uf: "blocked", p: undefined })} className={chipClass} aria-current={userFilter === "blocked" ? "page" : undefined}>
              Blocked ({blockedCount})
            </Link>
          </div>
          {!users.length && <p className={MUTED}>No matching players found.</p>}
          <section className={GRID}>
            {users.map((u) => (
              <Card key={u.id}>
                <div className={HEAD}>
                  <Avatar seed={u.id} photo={photoUrl(u.photo_path)} />
                  <div className={WHO}>
                    <b>{u.name ?? "(no name)"}</b>
                    <small className={MUTED}>
                      {u.district ?? "no district"} · joined {istTime(u.created_at)}
                    </small>
                  </div>
                  {u.blocked && <Badge variant="destructive">Blocked</Badge>}
                </div>
                <AdminForm action={moderateUser} className={ACTIONS}>
                  <input type="hidden" name="user" value={u.id} />
                  <SubmitButton name="what" value={u.blocked ? "unblock" : "block"} danger={!u.blocked}>
                    {u.blocked ? "Unblock" : "Block"}
                  </SubmitButton>
                  {u.name && (
                    <SubmitButton name="what" value="name" danger>
                      Remove name
                    </SubmitButton>
                  )}
                  {u.photo_path && (
                    <SubmitButton name="what" value="photo" danger>
                      Remove photo
                    </SubmitButton>
                  )}
                  <Link href={`/players/${u.id}`} className={buttonVariants({ variant: "glass", size: "sm" })}>
                    Profile
                  </Link>
                </AdminForm>
                <div className={ACTIONS}>
                  <AdminForm action={moderateUser}>
                    <input type="hidden" name="user" value={u.id} />
                    <input type="hidden" name="what" value="delete" />
                    <SubmitButton confirm>Delete user</SubmitButton>
                  </AdminForm>
                </div>
              </Card>
            ))}
          </section>
          {usersMatched > PAGE_SIZE && (
            <Pager from={from} shown={users.length} total={usersMatched} prev={page > 1 ? uLink({ p: page - 1 }) : null} next={uLink({ p: page + 1 })} />
          )}
        </>
      )}
    </Shell>
  );
}
