import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-[#f3f6fb] px-5 py-16 text-center text-[#162f53] [color-scheme:light]">
      <div className="w-full max-w-md rounded-xl border border-[#dce5f1] bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Welcome to Shelf</h1>
        <p className="mt-3 text-sm leading-6 text-[#6f819f]">
          Find books and keep your notes in one place.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-[#284dce] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1c3daa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#284dce]"
        >
          Sign in or create an account
        </Link>
      </div>
    </main>
  );
}
