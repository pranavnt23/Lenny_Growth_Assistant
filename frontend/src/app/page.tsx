import Link from "next/link";
import { Sparkles, ArrowRight, MessageSquare, Code, BookOpen, Layers } from "lucide-react";

export default function Home() {
  return (
    <main className="flex-1 bg-white dark:bg-neutral-950 flex flex-col justify-center items-center px-6 py-20 text-center max-w-5xl mx-auto">
      {/* Badge */}
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-200/50 bg-indigo-50/20 text-indigo-600 dark:border-indigo-900/30 dark:bg-indigo-950/20 dark:text-indigo-400 text-[10px] font-semibold tracking-wider uppercase mb-6">
        <Sparkles className="h-3 w-3" />
        Now Seeding Lenny's Transcripts
      </div>

      {/* Hero Title */}
      <h1 className="text-3xl sm:text-5xl font-bold text-neutral-950 dark:text-neutral-50 tracking-tight max-w-3xl leading-tight mb-6">
        Conversational Workspace Grounded on <span className="text-indigo-600 dark:text-indigo-400">Lenny's Podcast</span>
      </h1>

      {/* Description */}
      <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 max-w-xl mb-10 leading-relaxed">
        Unlock product insights, growth frameworks, and organizational models. Ask expert PM questions, generate Atomic Essays in the Ship30for30 style, and preview rendered HTML/CSS code templates inline.
      </p>

      {/* Call to Actions */}
      <div className="flex flex-wrap gap-4 justify-center mb-16">
        <Link
          href="/chat"
          className="flex items-center gap-2 px-6 py-3 bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-850 dark:hover:bg-neutral-50 rounded-lg text-xs font-semibold shadow-sm transition-all duration-150 group"
        >
          Open Chat Workspace
          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
        <Link
          href="/docs"
          className="flex items-center gap-2 px-6 py-3 border border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700 text-neutral-600 dark:text-neutral-400 dark:hover:text-neutral-200 rounded-lg text-xs font-semibold bg-neutral-50/50 dark:bg-neutral-900/50 transition-all duration-150"
        >
          View Documentation
        </Link>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl border-t border-neutral-200 dark:border-neutral-800 pt-16 text-left">
        <div className="space-y-2.5">
          <div className="h-8 w-8 rounded-md bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-neutral-900 dark:text-neutral-100">
            <MessageSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h3 className="text-sm font-semibold text-neutral-950 dark:text-neutral-50">
            Conversational RAG
          </h3>
          <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            Grounded reasoning driven by indexing transcripts of PM, growth, and engineering legends.
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="h-8 w-8 rounded-md bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-neutral-900 dark:text-neutral-100">
            <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h3 className="text-sm font-semibold text-neutral-950 dark:text-neutral-50">
            Ship30for30 Essays
          </h3>
          <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            Condense deep conversational ideas into structured 250-word atomic essays featuring crisp hooks and formatting.
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="h-8 w-8 rounded-md bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-neutral-900 dark:text-neutral-100">
            <Code className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h3 className="text-sm font-semibold text-neutral-950 dark:text-neutral-50">
            Interactive Artifacts
          </h3>
          <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            Extract code templates, css styles, and documents, then preview them side-by-side inside the iframe sandbox.
          </p>
        </div>
      </div>
    </main>
  );
}
