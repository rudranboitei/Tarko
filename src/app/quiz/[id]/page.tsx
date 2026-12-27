import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizPlayer } from "@/components/quiz-player";
import { isRoundId, ROUNDS } from "@/lib/rounds";

export async function generateMetadata({ params }: PageProps<"/quiz/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: isRoundId(id) ? `${ROUNDS[id].title} round` : "Quiz", robots: { index: false, follow: true } };
}

export default async function Page({ params }: PageProps<"/quiz/[id]">) {
  const { id } = await params;
  if (!isRoundId(id)) notFound();
  return <QuizPlayer key={id} id={id} />;
}
