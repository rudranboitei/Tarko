"use client";
import { Accordion, AccordionItem } from "./ui/accordion";

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <Accordion>
      {items.map(([question, answer]) => (
        <AccordionItem key={question} title={question}>
          <p>{answer}</p>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
