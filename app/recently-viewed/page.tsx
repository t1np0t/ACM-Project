"use client"

import Sidebar from "@/components/ui/sidebar";
import Topbar from "@/components/ui/topbar";

export default function RecentlyViewed() {
    return (
        <div className="min-h-screen bg-[#f3f6fb] lg:pl-49">
          <Topbar/>
          <Sidebar/>
        </div>
    )
}
