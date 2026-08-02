import { BookOpen, Key, Terminal, Code, Settings } from "lucide-react";

export default function DocsPage() {
  const sections = [
    {
      title: "Environment Configurations",
      icon: Key,
      desc: "The assistant expects standard keys declared inside the workspace root .env file:",
      content: (
        <pre className="p-3 bg-neutral-900 text-neutral-100 rounded-lg text-[10px] font-mono whitespace-pre overflow-x-auto">
          {`DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lenny_assistant
OLLAMA_BASE_URL=http://localhost:11434
MODEL_NAME=llama3.2:3b
GEMINI_API_KEY=your_gemini_api_key_here`}
        </pre>
      ),
    },
    {
      title: "Seeding Transcripts",
      icon: Terminal,
      desc: "To read Lenny's Podcast episodes, index paths inside the SQLite/PostgreSQL metadata. This scans the data/transcripts folder and sets database mappings without generating chunk embeddings.",
      content: (
        <div className="space-y-2 text-xs">
          <p className="font-semibold">Terminal trigger command:</p>
          <pre className="p-3 bg-neutral-900 text-neutral-100 rounded-lg text-[10px] font-mono">
            {`python backend/run.py --init-db`}
          </pre>
          <p className="text-neutral-500">
            Alternatively, hit the scan route from the UI to reload dynamically.
          </p>
        </div>
      ),
    },
    {
      title: "Artifact Creation Format",
      icon: Code,
      desc: "The assistant automatically parses generated response blocks wrapped in syntax formatting. Supported tags will render inline in the right side-panel:",
      content: (
        <div className="space-y-1 text-xs list-disc pl-4 text-neutral-600 dark:text-neutral-400">
          <li><code>html</code>: interactive mocks, dashboard structures, tables.</li>
          <li><code>css</code>: standalone CSS sheets.</li>
          <li><code>markdown</code>: formatted atomic takeaways and outlines.</li>
        </div>
      ),
    },
  ];

  return (
    <main className="flex-1 overflow-y-auto bg-white dark:bg-neutral-950 px-6 py-10 max-w-3xl mx-auto w-full">
      <div className="flex items-center gap-2 mb-6 pb-2 border-b border-neutral-200 dark:border-neutral-800">
        <BookOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
          User Documentation
        </h2>
      </div>

      <div className="space-y-8">
        {sections.map((sec, idx) => {
          const Icon = sec.icon;
          return (
            <div key={idx} className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-neutral-850 dark:text-neutral-200">
                <Icon className="h-4 w-4 text-indigo-600 dark:text-indigo-450" />
                <span>{sec.title}</span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                {sec.desc}
              </p>
              {sec.content}
            </div>
          );
        })}
      </div>
    </main>
  );
}
