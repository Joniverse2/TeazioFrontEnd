"use client";

import { useEffect, useRef, useState } from "react";
import { Schema, DocCollection, Doc } from "@blocksuite/store";
import { AffineSchemas } from "@blocksuite/blocks";
import * as Y from "yjs";
import { effects as blocksEffects } from "@blocksuite/blocks/effects";
import { effects as presetsEffects } from "@blocksuite/presets/effects";
import { FileText, Frame, Plus, Play, ChevronLeft } from "lucide-react";
import "@toeverything/theme/style.css";

// SAFELY REGISTER THE NATIVE WEB COMPONENTS
if (typeof window !== "undefined") {
  try {
    blocksEffects();
    presetsEffects();
  } catch (e) {}
}

let globalWorkspace: DocCollection | null = null;

export default function WorkspaceManager({ id }: { id: string }) {
  const [workspace, setWorkspace] = useState<DocCollection | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [activeDoc, setActiveDoc] = useState<Doc | null>(null);
  const [viewMode, setViewMode] = useState<"page" | "edgeless">("page");
  const [bootTrigger, setBootTrigger] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);

  // Extract actual physical documents, filtering out nulls safely
  const syncDocsList = (ws: DocCollection) => {
    if (!ws) return;
    const loadedDocs: Doc[] = [];
    for (const docId of ws.docs.keys()) {
      const physicalDoc = ws.getDoc(docId);
      if (physicalDoc) loadedDocs.push(physicalDoc);
    }
    setDocs(loadedDocs);
  };

  useEffect(() => {
    if (!globalWorkspace) {
      const schema = new Schema().register(AffineSchemas);
      globalWorkspace = new DocCollection({ schema, id: `workspace-${id}` });
      globalWorkspace.meta.initialize();
    }
    setWorkspace(globalWorkspace);
    syncDocsList(globalWorkspace);
  }, [id]);

  // 🚀 HYDRATION SIDE-EFFECT
  useEffect(() => {
    // Only attempt hydration if the doc is loaded but has no root
    if (activeDoc && activeDoc.loaded && !activeDoc.root) {
      try {
        const pageBlockId = activeDoc.addBlock("affine:page", { title: new Y.Text("") });
        activeDoc.addBlock("affine:surface", {}, pageBlockId);
        const noteId = activeDoc.addBlock("affine:note", { displayMode: 'both', xywh: '[0,0,800,95]' }, pageBlockId);
        activeDoc.addBlock("affine:paragraph", { text: new Y.Text("") }, noteId);
        
        // Force a re-render now that the root exists
        setBootTrigger(prev => prev + 1);
      } catch (e) {
        console.error("Critical Hydration Failure:", e);
      }
    }
  }, [activeDoc, activeDoc?.loaded]);

  // 🚀 THE NATIVE HYDRATOR & BOOTLOADER
  const handleOpenDoc = (targetId: string) => {
    if (!globalWorkspace || typeof targetId !== "string") return;
    
    const doc = globalWorkspace.getDoc(targetId);
    if (!doc) return;

    setActiveDoc(doc);
    setViewMode("page");
  };

  const handleCreatePage = () => {
    if (!workspace) return;
    const newDoc = workspace.createDoc();
    handleOpenDoc(newDoc.id);
    syncDocsList(workspace);
  };

  useEffect(() => {
    if (!activeDoc || !containerRef.current) return;
    
    containerRef.current.innerHTML = "";
    document.documentElement.setAttribute('data-theme', 'light');

    const editor = document.createElement("affine-editor-container") as any;
    editor.mode = viewMode;
    editor.doc = activeDoc;
    
    editor.style.display = "block";
    editor.style.width = "100%";
    editor.style.height = "100%";
    editor.style.outline = "none";
    
    if (viewMode === "edgeless") {
      editor.style.setProperty("--affine-background-primary-color", "#fafafa");
      editor.style.setProperty("--affine-edgeless-grid-color", "#e4e4e7");
    } else {
      editor.style.setProperty("--affine-background-primary-color", "#ffffff");
    }

    // 🚀 NATIVE ROUTER: Catch clicks traversing up from nested Shadow DOM embed blocks
    const handleDomClick = (e: MouseEvent) => {
       const path = e.composedPath();
       for (const node of path) {
          const el = node as HTMLElement;
          // Intercept clicks on any element BlockSuite tagged with a docId
          if (el && el.dataset && 'docId' in el.dataset) {
             const targetId = el.dataset.docId;
             if (!targetId || targetId === "null" || targetId === "undefined") {
                 return; // Strict null-guard: Drop event early
             }
             e.preventDefault();
             e.stopPropagation();
             handleOpenDoc(targetId);
             return;
          }
       }
    };

    containerRef.current.addEventListener('click', handleDomClick, true);
    containerRef.current.appendChild(editor);

    return () => {
      if (containerRef.current) {
        containerRef.current.removeEventListener('click', handleDomClick, true);
        containerRef.current.innerHTML = "";
      }
    };
  }, [activeDoc, viewMode]);

  const handlePresentation = () => {
    if (containerRef.current && viewMode === "edgeless") {
      try {
        const editor = containerRef.current.querySelector('affine-editor-container') as any;
        const gfx = editor?.host?.std?.get('affine:gfx');
        if (gfx?.tool) {
          const isPresenting = gfx.tool.currentToolName === 'frameNavigator';
          gfx.tool.setTool(isPresenting ? 'default' : 'frameNavigator');
        }
      } catch (e) {}
    }
  };

  if (!workspace) return null;

  if (!activeDoc) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-50 p-8" style={{ minHeight: 'calc(100vh - 3.5rem)' }}>
        {docs.length === 0 ? (
          <div className="text-center max-w-md">
            <div className="w-16 h-16 bg-white border border-zinc-200 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
              <Frame className="w-8 h-8 text-zinc-400" />
            </div>
            <h2 className="text-2xl font-semibold text-zinc-900 mb-2">Welcome to your Workspace</h2>
            <p className="text-zinc-500 mb-8">This workspace is currently empty. Create a page to start organizing your thoughts, drawing on the whiteboard, or building playbooks.</p>
            <button onClick={handleCreatePage} className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors font-medium shadow-sm">
              <Plus className="w-5 h-5" />
              Create First Page
            </button>
          </div>
        ) : (
          <div className="w-full max-w-4xl h-full pt-12">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold text-zinc-900">Organizer</h1>
              <button onClick={handleCreatePage} className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors font-medium text-sm shadow-sm">
                <Plus className="w-4 h-4" />
                New Page
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {docs.filter(doc => doc !== null && doc.root !== null).map(doc => {
                if (!doc || !doc.id) return null;
                const displayId = doc.id.includes(':') ? doc.id.split(':')[1]?.substring(0,8) : doc.id.substring(0,8);
                return (
                  <div key={doc.id} onClick={() => handleOpenDoc(doc.id)} className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm hover:shadow-md hover:border-zinc-300 transition-all cursor-pointer group">
                    <div className="w-10 h-10 bg-zinc-50 rounded-lg border border-zinc-100 flex items-center justify-center mb-4 group-hover:bg-zinc-100 transition-colors">
                      <FileText className="w-5 h-5 text-zinc-500" />
                    </div>
                    <h3 className="font-semibold text-zinc-900 mb-1">{doc.meta?.title || "Untitled Page"}</h3>
                    <p className="text-sm text-zinc-400 font-mono text-xs">ID: {displayId}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // 🚀 THE BOOT SEQUENCE
  if (!activeDoc) return null;

  if (!activeDoc.loaded) {
    activeDoc.load(() => {
      setBootTrigger(prev => prev + 1);
    });
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-50" style={{ height: 'calc(100vh - 3.5rem)' }}>
        <div className="animate-pulse text-zinc-500 font-medium">Loading Document...</div>
      </div>
    );
  }

  if (!activeDoc.root) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-50" style={{ height: 'calc(100vh - 3.5rem)' }}>
        <div className="animate-pulse text-zinc-500 font-medium">Initializing Document...</div>
      </div>
    );
  }

  return (
    <div className="w-full bg-zinc-50 relative flex flex-col" style={{ height: 'calc(100vh - 3.5rem)' }}>
      <div className="h-14 bg-white border-b border-zinc-200 px-4 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center gap-2">
          <button onClick={() => { syncDocsList(workspace); setActiveDoc(null); }} className="flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 px-2 py-1.5 rounded-md hover:bg-zinc-100 transition-colors">
            <ChevronLeft className="w-4 h-4" />
            Organizer
          </button>
          <div className="w-px h-4 bg-zinc-200" />
          <button onClick={handleCreatePage} className="flex items-center gap-1 text-sm font-medium text-zinc-600 hover:text-zinc-900 px-2 py-1.5 rounded-md hover:bg-zinc-100 transition-colors">
            <Plus className="w-4 h-4" />
            New
          </button>
        </div>

        <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-lg">
           {viewMode === "edgeless" && (
             <button onClick={handlePresentation} className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-teal-700 hover:text-teal-800 hover:bg-white shadow-sm transition-all mr-1 border-r border-zinc-200 pr-4">
               <Play className="w-4 h-4" />
               Present
             </button>
           )}
          <button onClick={() => setViewMode("page")} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === "page" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"}`}>
            <FileText className="w-4 h-4" />
            Page
          </button>
          <button onClick={() => setViewMode("edgeless")} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === "edgeless" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"}`}>
            <Frame className="w-4 h-4" />
            Edgeless
          </button>
        </div>
      </div>

      <div className="flex-1 relative w-full overflow-hidden">
        <div ref={containerRef} className="absolute inset-0 w-full h-full" />
      </div>
    </div>
  );
}
