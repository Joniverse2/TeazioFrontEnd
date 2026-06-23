import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import EditorWrapper from "@/components/EditorWrapper";

export default async function OrganiserPage({ params }: { params: Promise<{ id: string }> }) {
  // Await the params to securely resolve the ID on the server
  const resolvedParams = await params;
  const id = resolvedParams.id;

  return (
    <div className="bg-white min-h-screen flex flex-col">
      <header className="h-14 border-b border-zinc-200 px-4 flex items-center gap-4">
        <Link href="/" className="text-zinc-500 hover:text-zinc-900 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <span className="text-sm font-medium text-zinc-900">Workspace: {id}</span>
      </header>
      <main className="flex-1 w-full h-full relative">
        <EditorWrapper id={id} />
      </main>
    </div>
  );
}
