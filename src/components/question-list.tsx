import type { Question } from "@/lib/types";
import { Disclosure } from "./shared/disclosure";
import { buttonVariants } from "./ui/button";

/** Questions with their answers folded away. Rendered on the server, so search engines read all of it. */
export function QuestionList({ items, lang = "en" }: { items: Question[]; lang?: "en" | "or" }) {
  return (
    <ol className="flex flex-col gap-2">
      {items.map((q, i) => {
        const odia = lang === "or" ? q.odia : null;
        const text = odia ?? q;
        return (
          <li key={q.id}>
            <Disclosure
              summary={
                <>
                  <b>
                    {i + 1}. {text.question}
                  </b>
                  {lang === "en" && q.odia && (
                    <small lang="or" className="text-sm font-normal text-muted-foreground">
                      {q.odia.question}
                    </small>
                  )}
                </>
              }
            >
              <p className="font-semibold text-success-foreground">✅ {text.answer}</p>
              <p className="text-muted-foreground">{text.explanation}</p>
              <a href={q.source} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "link", size: "inline", className: "self-start text-sm" })}>
                {lang === "or" ? "ଉତ୍ସ ପଢ଼ନ୍ତୁ" : "Read source"}
              </a>
            </Disclosure>
          </li>
        );
      })}
    </ol>
  );
}
