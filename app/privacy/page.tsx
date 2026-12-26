export const metadata = { title: "Privacy - Learnmaxxing" };

export default function Privacy() {
  return (
    <main className="mx-auto max-w-xl p-6">
      <article className="rounded-2xl bg-white p-6 text-ink">
        <h1 className="font-display text-3xl font-black">Privacy</h1>
        <h2 className="mt-6 text-xl font-extrabold">What we store</h2>
        <ul className="mt-2 list-disc pl-5">
          <li>Your email, if you host.</li>
          <li>A guest session ID in your browser.</li>
          <li>Nicknames and characters.</li>
          <li>Question sets you create.</li>
          <li>Uploaded documents, only until they&apos;re processed. Then they&apos;re deleted.</li>
          <li>Game results and answers, kept so rankings and reviews stay viewable.</li>
        </ul>
        <h2 className="mt-6 text-xl font-extrabold">AI processing</h2>
        <p className="mt-2">Imported documents are sent to Anthropic&apos;s Claude API to draft questions.</p>
        <h2 className="mt-6 text-xl font-extrabold">Deletion</h2>
        <p className="mt-2">Ask the site owner to delete your account.</p>
      </article>
    </main>
  );
}
