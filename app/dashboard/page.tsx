import Link from "next/link";
import { PencilSimple, SignOut } from "@phosphor-icons/react/dist/ssr";
import { Avatar } from "@/components/avatar/Avatar";
import { isAdminUser, requireHost } from "@/lib/auth/roles";
import { readProfile } from "@/lib/avatar/profile";

export default async function Dashboard() {
  const user = await requireHost();
  const { avatar, nickname } = readProfile(user);
  const isAdmin = isAdminUser(user);
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center gap-3">
        <Avatar code={avatar} label={`${nickname}'s character`} size={40} />
        <div className="mr-auto">
          <p className="font-black">
            {nickname}
            {isAdmin && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-sm text-ink">Admin</span>}
          </p>
          <p className="text-sm">Signed in as {user.email}</p>
        </div>
        <Link href="/profile" className="inline-flex items-center gap-1 rounded-lg bg-white px-4 py-2 font-bold text-ink">
          <PencilSimple weight="fill" aria-hidden /> Edit character
        </Link>
        <form action="/auth/signout" method="post">
          <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-accent px-4 py-2 font-black text-ink">
            <SignOut weight="fill" aria-hidden /> Sign out
          </button>
        </form>
      </header>
      <section className="rounded-2xl bg-white p-6 text-ink">
        <p className="font-bold">No topics yet.</p>
      </section>
    </main>
  );
}
