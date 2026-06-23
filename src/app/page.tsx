"use client";

import { useState } from "react";
import Link from "next/link";
import { Folder, Plus } from "lucide-react";

type Organiser = {
  id: string;
  title: string;
  lastEdited: string;
};

export default function Home() {
  const [organisers, setOrganisers] = useState<Organiser[]>([
    { id: '1', title: 'Grade 10 Science', lastEdited: '2 hrs ago' },
    { id: '2', title: 'Cambridge Biology', lastEdited: '1 day ago' }
  ]);

  const handleNewOrganiser = () => {
    const newId = Math.random().toString(36).substring(2, 9);
    setOrganisers([...organisers, {
      id: newId,
      title: "Untitled Organiser",
      lastEdited: "Just now"
    }]);
  };

  return (
    <div className="flex flex-col">
      <h1 className="text-2xl font-semibold tracking-tight mt-8 mb-6 px-8 text-zinc-900">
        Teacher's Desk
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 px-8">
        {organisers.map((org) => (
          <Link href={`/organiser/${org.id}`} key={org.id}>
            <div className="bg-white border border-zinc-200 rounded-xl p-5 cursor-pointer hover:border-zinc-300 hover:shadow-sm transition-all group flex flex-col justify-between min-h-[140px]">
              <div>
                <Folder className="w-5 h-5 text-zinc-400 mb-3" />
                <h2 className="font-medium text-zinc-900">{org.title}</h2>
              </div>
              <p className="text-xs text-zinc-400 mt-4">Last edited {org.lastEdited}</p>
            </div>
          </Link>
        ))}

        <button 
          onClick={handleNewOrganiser}
          className="border-dashed border-2 border-zinc-200 hover:border-zinc-300 hover:bg-zinc-100/50 bg-transparent transition-all cursor-pointer rounded-xl flex flex-col items-center justify-center text-zinc-500 hover:text-zinc-900 min-h-[140px]"
        >
          <Plus className="w-6 h-6 mb-2" />
          <span className="font-medium">New Organiser</span>
        </button>
      </div>
    </div>
  );
}
