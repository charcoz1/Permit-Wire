import Link from "next/link";

export default function NotFound() {
  return <main className="mx-auto max-w-2xl px-4 py-20 text-center"><h1 className="text-[32px] font-extrabold">That page isn&apos;t here</h1><p className="mt-2 text-dim">The link may be old or mistyped.</p><Link href="/" className="btn mt-6">See all cities</Link></main>;
}
