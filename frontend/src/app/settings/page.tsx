"use client";

import { useEffect, useState } from "react";
import { useSettingsStore } from "@/stores/use-settings-store";
import { fetchSettings, updateSettings } from "@/services/api";
import { Check, Settings, Save, AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/utils/cn";

export default function SettingsPage() {
  const { settings, setSettings, updateSettings: setStoreSettings } = useSettingsStore();

  const [provider, setProvider] = useState<"ollama" | "gemini">("ollama");
  const [modelName, setModelName] = useState("llama3.2:3b");
  const [apiKey, setApiKey] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [topP, setTopP] = useState(0.9);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [systemPrompt, setSystemPrompt] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const config = await fetchSettings();
        setSettings(config);
        setProvider(config.provider);
        setModelName(config.model_name);
        setApiKey(config.api_key || "");
        setTemperature(config.temperature);
        setTopP(config.top_p ?? 0.9);
        setMaxTokens(config.max_tokens ?? 2048);
        setSystemPrompt(config.system_prompt || "");
      } catch (err: any) {
        setError(err.message || "Failed to load settings configuration from API.");
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const payload = {
        provider,
        model_name: modelName,
        api_key: provider === "gemini" ? apiKey : undefined,
        temperature,
        top_p: topP,
        max_tokens: maxTokens,
        system_prompt: systemPrompt,
      };

      const updated = await updateSettings(payload);
      setSettings(updated);
      setStoreSettings(updated);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Failed to save configuration settings.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white dark:bg-neutral-950">
        <RefreshCw className="h-6 w-6 text-neutral-400 animate-spin" />
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto bg-white dark:bg-neutral-950 px-6 py-10 max-w-2xl mx-auto w-full">
      <div className="flex items-center gap-2 mb-6 pb-2 border-b border-neutral-200 dark:border-neutral-800">
        <Settings className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
          LLM Connection Settings
        </h2>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Alerts */}
        {error && (
          <div className="flex items-center gap-2 p-3 border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-lg text-xs">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 p-3 border border-green-200 dark:border-green-900/30 bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 rounded-lg text-xs">
            <Check className="h-4 w-4 flex-shrink-0" />
            <span>Settings saved successfully!</span>
          </div>
        )}

        {/* Provider Switch */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider">
            Active LLM Provider
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setProvider("ollama");
                setModelName("llama3.2:3b");
              }}
              className={cn(
                "flex-1 py-3 border rounded-lg text-xs font-semibold transition-colors duration-150",
                provider === "ollama"
                  ? "bg-neutral-900 border-neutral-800 dark:bg-white dark:border-neutral-200 text-white dark:text-neutral-900 shadow-sm"
                  : "border-neutral-200 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-900 text-neutral-600 dark:text-neutral-400"
              )}
            >
              Local Ollama Instance
            </button>
            <button
              type="button"
              onClick={() => {
                setProvider("gemini");
                setModelName("gemini-2.5-flash");
              }}
              className={cn(
                "flex-1 py-3 border rounded-lg text-xs font-semibold transition-colors duration-150",
                provider === "gemini"
                  ? "bg-neutral-900 border-neutral-800 dark:bg-white dark:border-neutral-200 text-white dark:text-neutral-900 shadow-sm"
                  : "border-neutral-200 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-900 text-neutral-600 dark:text-neutral-400"
              )}
            >
              Google Gemini Cloud
            </button>
          </div>
        </div>

        {/* Credentials / API Key (Conditional for Gemini) */}
        {provider === "gemini" && (
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider">
              Google Gemini API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Paste your Gemini API Key here"
              className="w-full px-3 py-2.5 rounded-lg border border-neutral-200 dark:border-neutral-850 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-50 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
            />
            <p className="text-[10px] text-neutral-400">
              API key overrides the environment variables for this workspace session.
            </p>
          </div>
        )}

        {/* Model Name */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider">
            Model Name Target
          </label>
          <input
            type="text"
            value={modelName}
            onChange={(e) => setModelName(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-neutral-200 dark:border-neutral-850 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-50 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
          />
          <p className="text-[10px] text-neutral-400">
            For Ollama, e.g. <code>llama3.2:3b</code> or <code>mistral</code>. For Gemini, e.g. <code>gemini-2.5-flash</code> or <code>gemini-2.5-pro</code>.
          </p>
        </div>


        {/* Temperature */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-neutral-500 uppercase tracking-wider">
            <span>Sampling Temperature</span>
            <span className="font-mono text-neutral-900 dark:text-neutral-100">{temperature}</span>
          </div>
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-full accent-indigo-600 dark:accent-indigo-400 cursor-pointer"
          />
          <p className="text-[10px] text-neutral-400">
            Higher values introduce more random, creative phrasing; lower values are deterministic.
          </p>
        </div>

        {/* Top P */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-neutral-500 uppercase tracking-wider">
            <span>Top P (Nucleus Sampling)</span>
            <span className="font-mono text-neutral-900 dark:text-neutral-100">{topP}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={topP}
            onChange={(e) => setTopP(parseFloat(e.target.value))}
            className="w-full accent-indigo-600 dark:accent-indigo-400 cursor-pointer"
          />
          <p className="text-[10px] text-neutral-400">
            Controls the cumulative probability of token selection. Lower values focus on higher probability tokens.
          </p>
        </div>

        {/* Max Tokens */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider">
            Max Tokens Limit
          </label>
          <input
            type="number"
            min="1"
            max="8192"
            value={maxTokens}
            onChange={(e) => setMaxTokens(parseInt(e.target.value) || 2048)}
            className="w-full px-3 py-2.5 rounded-lg border border-neutral-200 dark:border-neutral-850 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-50 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
          />
          <p className="text-[10px] text-neutral-400">
            The maximum number of tokens to generate in the completion response.
          </p>
        </div>

        {/* System Prompt */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider">
            Custom System Prompt
          </label>
          <textarea
            rows={4}
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            placeholder="Introduce instructions to alter the assistant's persona or goals..."
            className="w-full px-3 py-2.5 rounded-lg border border-neutral-200 dark:border-neutral-850 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-50 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none font-sans"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-lg text-xs font-semibold transition-colors shadow-sm disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          Save Preferences
        </button>
      </form>
    </main>
  );
}
