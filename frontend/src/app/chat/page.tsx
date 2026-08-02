"use client";

import { useState } from "react";
import ChatSidebar from "@/components/chat/chat-sidebar";
import ChatArea from "@/components/chat/chat-area";
import ArtifactPanel from "@/components/artifact/artifact-panel";

export default function ChatWorkspace() {
  const [selectedArtifact, setSelectedArtifact] = useState<{
    title: string;
    content: string;
    type: "markdown" | "html" | "css";
    version?: number;
  } | null>(null);

  const handleArtifactSelect = (artifact: typeof selectedArtifact) => {
    setSelectedArtifact(artifact);
  };

  const handleCloseArtifact = () => {
    setSelectedArtifact(null);
  };

  return (
    <div className="flex-1 flex overflow-hidden h-full">
      {/* Sessions sidebar */}
      <ChatSidebar />

      {/* Main chat display */}
      <ChatArea onArtifactSelect={handleArtifactSelect} />

      {/* Side-by-side artifact panel container */}
      {selectedArtifact && (
        <ArtifactPanel artifact={selectedArtifact} onClose={handleCloseArtifact} />
      )}
    </div>
  );
}
