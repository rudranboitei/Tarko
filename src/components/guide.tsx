import { breadcrumbs, faqData, JsonLd } from "@/components/json-ld";
import { QuestionList } from "@/components/question-list";
import { Go } from "@/components/shared/go";
import { LinkGrid, LinkTile } from "@/components/shared/link-grid";
import { SectionTitle, Shell } from "@/components/shared/page";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RANKED_SECONDS } from "@/lib/rounds";
import { practicePool } from "@/lib/server/questions";
import { SITE } from "@/lib/site";
import { TOPICS, type TopicId } from "@/lib/topics";

/**
 * The Odisha quiz guide, in English (/odisha-gk) and Odia (/odia-quiz). The two are translations of each
 * other and point to each other with hreflang, so keep their sections in step.
 */
const COPY = {
  en: {
    path: "/odisha-gk",
    title: "Odisha GK Quiz",
    intro: [
      `${SITE.name} (${SITE.odiaName}) is a daily quiz about Odisha, in English and Odia. Every day there are 10 new ranked questions with ${RANKED_SECONDS} seconds for each, and your score counts for your district.`,
      "Practice rounds are free, have no timer and need no sign-in. Every answer comes with an explanation and a source.",
    ],
    play: "Play today’s quiz",
    practise: "Practise free",
    topics: "Choose a topic",
    news: "Current affairs",
    districts: "All 30 districts",
    samples: "Sample questions and answers",
    faqTitle: "Common questions",
    faq: [
      ["Is the Odisha quiz free?", "Yes. Playing is free."],
      ["Can I play in Odia?", "Yes. Tap the ଓ button at the top. Some questions are still only in English."],
      ["How does a district challenge work?", "A player challenges another district for their own, for 5 or 7 days. If both have at least 5 players, the higher average score wins."],
      ["Can I play from Bhubaneswar, Cuttack or any other town?", "Yes. You can play from anywhere. Pick your district when you sign in; Bhubaneswar is in Khordha."],
    ] as [string, string][],
    other: { href: "/odia-quiz", label: "ଓଡ଼ିଆରେ ପଢ଼ନ୍ତୁ", lang: "or" },
  },
  or: {
    path: "/odia-quiz",
    title: "ଓଡ଼ିଆ କୁଇଜ୍: ଓଡ଼ିଶା ସାଧାରଣ ଜ୍ଞାନ",
    intro: [
      `${SITE.odiaName} (${SITE.name}) ହେଉଛି ଓଡ଼ିଶା ବିଷୟରେ ଏକ ଦୈନିକ କୁଇଜ୍। ପ୍ରତିଦିନ ୧୦ଟି ନୂଆ ପ୍ରଶ୍ନ, ପ୍ରତି ପ୍ରଶ୍ନ ପାଇଁ ୧୫ ସେକେଣ୍ଡ। ଆପଣଙ୍କ ସ୍କୋର୍ ନିଜ ଜିଲ୍ଲା ପାଇଁ ଗଣାଯାଏ।`,
      "ଅଭ୍ୟାସ ମାଗଣା। ସେଥିରେ ସମୟ ସୀମା କିମ୍ବା ସାଇନ୍ ଇନ୍ ଦରକାର ନାହିଁ। ପ୍ରତି ଉତ୍ତର ସହିତ ବୁଝାମଣା ଓ ଉତ୍ସ ଅଛି।",
    ],
    play: "ଆଜିର କୁଇଜ୍ ଖେଳନ୍ତୁ",
    practise: "ମାଗଣା ଅଭ୍ୟାସ",
    topics: "ବିଷୟ ବାଛନ୍ତୁ",
    news: "ସାମ୍ପ୍ରତିକ ଘଟଣା",
    districts: "୩୦ଟି ଜିଲ୍ଲା",
    samples: "ନମୁନା ପ୍ରଶ୍ନ ଓ ଉତ୍ତର",
    faqTitle: "ସାଧାରଣ ପ୍ରଶ୍ନ",
    faq: [
      ["ଓଡ଼ିଶା କୁଇଜ୍ ମାଗଣା କି?", "ହଁ। ଖେଳିବା ମାଗଣା।"],
      ["ଓଡ଼ିଆରେ ଖେଳିହେବ କି?", "ହଁ। ଉପରେ ଥିବା ଓ ବଟନ୍ ଦବାନ୍ତୁ। କିଛି ପ୍ରଶ୍ନ ଏପର୍ଯ୍ୟନ୍ତ କେବଳ ଇଂରାଜୀରେ ଅଛି।"],
      ["ଜିଲ୍ଲା ଲଢ଼େଇ କିପରି ହୁଏ?", "ଜଣେ ଖେଳାଳି ନିଜ ଜିଲ୍ଲା ପକ୍ଷରୁ ଅନ୍ୟ ଜିଲ୍ଲାକୁ ୫ କିମ୍ବା ୭ ଦିନ ପାଇଁ ଚ୍ୟାଲେଞ୍ଜ୍ କରନ୍ତି। ଉଭୟ ଜିଲ୍ଲାରେ ଅତି କମରେ ୫ ଜଣ ଖେଳାଳି ଥିଲେ, ଅଧିକ ହାରାହାରି ସ୍କୋର୍ ଥିବା ଜିଲ୍ଲା ଜିତେ।"],
      ["ଭୁବନେଶ୍ୱର, କଟକ କିମ୍ବା ଅନ୍ୟ ସହରରୁ ଖେଳିହେବ କି?", "ହଁ। ଯେକୌଣସି ସ୍ଥାନରୁ ଖେଳିହେବ। ସାଇନ୍ ଇନ୍ କରିବା ସମୟରେ ନିଜ ଜିଲ୍ଲା ବାଛନ୍ତୁ। ଭୁବନେଶ୍ୱର ଖୋର୍ଦ୍ଧା ଜିଲ୍ଲାରେ ଅଛି।"],
    ] as [string, string][],
    other: { href: "/odisha-gk", label: "Read in English", lang: "en" },
  },
};

export async function Guide({ lang }: { lang: "en" | "or" }) {
  const c = COPY[lang];
  const all = (await practicePool()).sort((a, b) => a.id - b.id);
  // A small, fixed sample: the whole bank would make the ranked quiz easy to look up.
  const samples = (Object.keys(TOPICS) as TopicId[]).flatMap((id) =>
    all.filter((q) => TOPICS[id].art.includes(q.art) && (lang === "en" || q.odia)).slice(0, 2),
  );

  return (
    <Shell lang={lang} title={c.title}>
      <JsonLd data={breadcrumbs([[SITE.name, "/"], [c.title, c.path]])} />
      <JsonLd data={faqData(c.faq)} />
      {c.intro.map((p) => (
        <p key={p} className="text-muted-foreground">
          {p}
        </p>
      ))}
      <Go href="/daily" className={buttonVariants({ size: "lg", block: true })} data-sound="start">
        {c.play}
      </Go>
      <Go href="/practice" className={buttonVariants({ variant: "glass", block: true })}>
        {c.practise}
      </Go>

      <SectionTitle>{c.topics}</SectionTitle>
      <LinkGrid aria-label={c.topics}>
        {(Object.keys(TOPICS) as TopicId[]).map((id) => (
          <LinkTile key={id} href={`/odisha-gk/${id}`}>
            {lang === "or" ? TOPICS[id].odia : TOPICS[id].name}
          </LinkTile>
        ))}
        <LinkTile href="/current-affairs">{c.news}</LinkTile>
        <LinkTile href="/districts">{c.districts}</LinkTile>
      </LinkGrid>

      {samples.length > 0 && (
        <>
          <SectionTitle>{c.samples}</SectionTitle>
          <QuestionList items={samples} lang={lang} />
        </>
      )}

      <SectionTitle>{c.faqTitle}</SectionTitle>
      {c.faq.map(([question, answer]) => (
        <Card as="section" key={question}>
          <b className="font-semibold">{question}</b>
          <p className="text-muted-foreground">{answer}</p>
        </Card>
      ))}
      <Go href={c.other.href} className={buttonVariants({ variant: "link", size: "inline", className: "self-center" })} lang={c.other.lang}>
        {c.other.label}
      </Go>
    </Shell>
  );
}
