import Link from "next/link";
import { JoinCodeForm } from "@/components/JoinCodeForm";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-6 p-6 pt-16 text-center">
      <h1 className="font-display text-5xl font-black">Learnmaxxing</h1>
      <p className="text-xl font-bold">Study together. Win together.</p>
      <div className="w-full rounded-2xl bg-white p-6 text-left">
        <JoinCodeForm />
      </div>
      <Link href="/login" className="font-bold underline">Sign in to host</Link>
    </main>
  );
}
