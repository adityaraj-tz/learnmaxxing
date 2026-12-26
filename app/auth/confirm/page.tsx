// GET must not verify: mail scanners prefetch links and would burn the one-time token.
export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string; next?: string }>;
}) {
  const { token_hash = "", type = "", next = "" } = await searchParams;
  return (
    <main className="mx-auto max-w-sm p-6">
      <form action="/auth/confirm/verify" method="post" className="flex flex-col gap-4 rounded-2xl bg-white p-6 text-ink">
        <h1 className="font-display text-2xl font-black">Almost there</h1>
        <input type="hidden" name="token_hash" value={token_hash} />
        <input type="hidden" name="type" value={type} />
        <input type="hidden" name="next" value={next} />
        <button type="submit" className="rounded-lg bg-accent px-4 py-2 font-display font-black text-ink">
          Continue signing in
        </button>
      </form>
    </main>
  );
}
