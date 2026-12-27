"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { DISTRICTS } from "@/lib/districts";
import { ProfileSchema, type ProfileInput } from "@/lib/profile";
import { SignOut } from "./busy";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Field, Input, Select } from "./ui/field";
import { Spinner } from "./ui/spinner";

async function send(url: string, init: RequestInit) {
  const response = await fetch(url, init).catch(() => null);
  if (response?.ok) return "";
  return (await response?.json().catch(() => null))?.error ?? "Something went wrong. Try again.";
}

export function ProfileForm(props: { name: string; age: number | null; gender: string | null; district: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      name: props.name,
      age: props.age ?? undefined,
      gender: (props.gender ?? undefined) as ProfileInput["gender"],
      district: props.district as ProfileInput["district"],
    },
  });

  const save = handleSubmit(async (values) => {
    const error = await send("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setMessage(error || "Saved");
    if (!error) router.refresh();
  });

  return (
    <>
      <Card as="form" className="gap-3" onSubmit={save} noValidate>
        <Field label="Name shown in ranking" error={errors.name?.message}>
          <Input autoComplete="nickname" maxLength={40} {...register("name")} />
        </Field>
        <Field label="Age" error={errors.age?.message}>
          <Input type="number" inputMode="numeric" min={10} max={100} {...register("age", { valueAsNumber: true })} />
        </Field>
        <Field label="Gender" error={errors.gender?.message}>
          <Select {...register("gender")}>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </Select>
        </Field>
        <Field label="District" error={errors.district?.message}>
          <Select {...register("district")}>
            <option value="">Choose your district</option>
            {DISTRICTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </Select>
        </Field>
        <Button type="submit" block disabled={isSubmitting}>
          {isSubmitting && <Spinner />}
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
      </Card>

      {message && (
        <p className="text-center text-sm font-medium" role="status">
          {message}
        </p>
      )}

    </>
  );
}

/** Sign out and delete, kept at the very bottom of the profile page. */
export function AccountActions() {
  const [message, setMessage] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [confirm, setConfirm] = useState(false);

  async function remove() {
    if (!confirm) return setConfirm(true);
    setDeleting(true);
    const error = await send("/api/account", { method: "DELETE" });
    if (error) {
      setDeleting(false);
      return setMessage(error);
    }
    // A full reload clears the signed-in state everywhere.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }

  return (
    <section className="mt-6 flex flex-col gap-3 border-t border-foreground/15 pt-6" aria-label="Account">
      <SignOut />
      <Button variant="link" size="inline" className="self-center text-sm text-destructive" onClick={remove} disabled={deleting}>
        {deleting && <Spinner />}
        {confirm ? "Tap again to delete for good" : "Delete my account"}
      </Button>
      {message && (
        <p className="text-center text-sm font-medium" role="status">
          {message}
        </p>
      )}
    </section>
  );
}
