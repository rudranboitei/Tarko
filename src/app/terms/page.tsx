import { Faq } from "@/components/faq";
import { Shell } from "@/components/shared/page";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({ title: "Terms", description: `Rules for playing the ${SITE.name} Odisha quiz.`, path: "/terms" });

export default function Page() {
  return (
    <Shell sticker="bulb" title="Terms" sub="Draft. Needs review before launch.">
      <Faq
        items={[
          [`What is ${SITE.name} for?`, "Learning and practice. It is not affiliated with any government body or exam board."],
          ["Can answers be wrong?", "Yes. Check the linked source before relying on an answer."],
          ["Fair play", "One ranked attempt per account per day. A player can start two challenges a day. Offensive names or photos and cheating can get an account blocked."],
        ]}
      />
    </Shell>
  );
}
