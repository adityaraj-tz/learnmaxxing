import { redirect } from "next/navigation";
import { isHostUser } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import LoginForm from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (isHostUser(user)) redirect("/dashboard");
  return (
    <main className="mx-auto max-w-sm p-6">
      <div className="rounded-2xl bg-white p-6 text-ink">
        <h1 className="mb-4 font-display text-2xl font-black">Host sign in</h1>
        <LoginForm
          initialError={error === "link" ? "That sign-in link expired. Enter your email to get a new one." : undefined}
        />
      </div>
    </main>
  );
}
