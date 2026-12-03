"use client"

import Sidebar from "@/components/ui/sidebar";
import Topbar from "@/components/ui/topbar";
import Icon from "@/components/ui/icons"

export default function Dashboard() {
    return (
      <div className="min-h-screen bg-[#f3f6fb] lg:pl-49">
        <Topbar />
        <Sidebar />
        <main
          aria-label="Search"
          className="min-h-[calc(100vh-73px)] px-4 pt-[30px] pb-8 sm:pr-[26px] sm:pl-[34px]"
        >
          <section
            aria-label="Book search"
            className="rounded-2xl bg-[#eaf0ff] px-4 py-7 sm:px-7"
          >
            <form
              action="/search"
              method="get"
              role="search"
              className="flex min-h-[66px] items-center gap-4 rounded-lg border border-[#dce5f1] bg-white py-[7px] pr-[7px] pl-5 focus-within:ring-2 focus-within:ring-[#284dce]/30"
            >
              <Icon name="search" className="h-5 w-5 shrink-0 text-[#214cdf]" />
              <input
                type="search"
                name="q"
                aria-label="Search by title, author, or ISBN"
                placeholder="Search by title, author, or ISBN"
                className="min-w-0 flex-1 bg-transparent text-sm text-[#162f53] outline-none placeholder:text-[#798ba6] sm:text-base"
              />
              <button
                type="submit"
                aria-label="Search books"
                className="flex h-[49px] w-[49px] shrink-0 items-center justify-center rounded-[10px] bg-[#284dce] text-white transition-colors hover:bg-[#1c3daa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#284dce]"
              >
                <Icon name="search" className="h-7 w-7" />
              </button>
            </form>
          </section>
        </main>
      </div>
    );
}

