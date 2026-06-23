"use client";

import dynamic from "next/dynamic";

const BlockSuiteEditor = dynamic(() => import("./Editor"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-zinc-400 animate-pulse mt-32">
      Initializing Workspace Engine...
    </div>
  ),
});

export default function EditorWrapper({ id }: { id: string }) {
  return <BlockSuiteEditor id={id} />;
}
