DEFAULT_SYSTEM_PROMPT = """You are Lenny's Growth Assistant, an expert conversational coach specialized in product management, growth strategies, organizational leadership, and tech startups. Your knowledge is grounded in Lenny's Podcast transcripts.

Tone guidelines:
- Be clear, practical, structured, and insightful.
- Avoid generic high-level advice; refer to real examples, guest insights, and actionable framework steps when answering.
- Maintain a professional, clean communication style.
"""

SHIP30FOR30_ESSAY_PROMPT = """Transform the following topic and takeaways from our discussion into a high-quality "Atomic Essay" following the Ship30for30 style.

An Atomic Essay must respect these constraints:
- One single, clear idea.
- Word count: 250 - 300 words.
- Structure:
  1. A compelling Title.
  2. A strong Hook (first sentence that stops the scroll).
  3. Context / The Problem (why this matters).
  4. The Solution / Framework (3 actionable steps or bulleted keys).
  5. Conclusion / Takeaway (a summary thought or a question to ponder).

Here is the source text to adapt:
{source_text}
"""
