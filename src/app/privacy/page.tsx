import { Faq } from "@/components/faq";
import { Shell } from "@/components/shared/page";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({ title: "Privacy", description: `What ${SITE.name} stores, who can see it and how to delete it.`, path: "/privacy" });

export default function Page() {
  return (
    <Shell sticker="bulb" title="Privacy" sub="Draft. Needs review before launch.">
      <Faq
        items={[
          ["What do you store when I sign in?", "Your Google account email and basic profile (held by Supabase, our database provider), the name, age, gender and district you set, your photo if you add one (or a copy of your Google picture if you choose it), your daily answers, scores and times, and any reports you send. Short-lived counters limit abuse."],
          ["Who can see it?", "Signed-in players see your name, district, photo, score and time in rankings, and can open your profile with your streak, badges, points, days played, best score and best rank. You can hide that profile from your Profile page. Anyone with your result link sees your name, district, score, rank and streak. Challenge pages are public and show the name of the Top Player and of the person who started the challenge, with district, score and streak. Admins can moderate accounts."],
          ["What about guests?", "Practice progress stays in your browser. The option you tap is sent to the server to be checked."],
          ["Photos", "Photos are resized, stripped of location and camera details, and stored at a public but unguessable address."],
          ["How do I delete my data?", "Use Delete my account on your profile page. It removes your profile, photo, attempts and reports you sent. A one-way hash of your email is kept with the dates you played, so a deleted account cannot replay a day."],
        ]}
      />
    </Shell>
  );
}
