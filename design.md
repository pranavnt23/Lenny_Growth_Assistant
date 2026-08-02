# UI Design System - Lenny Growth Assistant

This document outlines the UI design guidelines, colors, layouts, typography, and component systems.

---

## 1. Design Philosophy

The aesthetic is inspired by premium technical products like **Linear**, **Claude**, and **Perplexity**.
- **Minimalism**: Focus on white space, clean borders, and clear hierarchy.
- **High Contrast**: Sleek dark and light modes with neutral shades.
- **No Gradients**: Zero flashy gradients or overly styled backgrounds. Clean solids only.
- **No Flashy Animations**: Use subtle, quick transitions (e.g., hover fades, sliding drawers) for interactivity rather than spring-loaded bouncy animations.

---

## 2. Color Palette

The interface uses a slate/neutral base with a single accent color (Indigo/Blue) for interaction states.

### Light Theme
- **Background**: `bg-neutral-50` / `bg-white`
- **Text Primary**: `text-neutral-900`
- **Text Secondary**: `text-neutral-500`
- **Borders**: `border-neutral-200`
- **Primary Button**: `bg-neutral-900 text-neutral-50 hover:bg-neutral-800`

### Dark Theme
- **Background**: `bg-neutral-950` / `bg-neutral-900`
- **Text Primary**: `text-neutral-50`
- **Text Secondary**: `text-neutral-400`
- **Borders**: `border-neutral-800`
- **Primary Button**: `bg-neutral-50 text-neutral-900 hover:bg-neutral-200`

### Brand Accent
- **Primary Indigo Accent**: `bg-indigo-600` / `text-indigo-600` / `hover:bg-indigo-700`

---

## 3. Typography

- **Fonts**: Inter or Roboto (from Google Fonts) as primary sans-serif fonts.
- **Headings**: Semibold and bold weights, no gradient overlays.
- **Sizes**:
  - Main headings: `text-2xl` to `text-3xl`
  - Subheaders: `text-lg` to `text-xl`
  - Body text: `text-sm` to `text-base`
  - Small labels/metadata: `text-xs`

---

## 4. Layout Structure

### 4.1. The Dual-Panel Chat Workspace
The central workspace utilizes a split screen design:
1. **Sidebar (Collapsible)**: Holds list of chat sessions, quick navigation (Docs, About), and the selected LLM indicator.
2. **Left Panel (Chat Interface)**: Contains chat history, scroll area, inputs, and provider selector.
3. **Right Panel (Artifact Viewer / Essay Generator)**: Collapsible preview drawer that displays rendered HTML, CSS, Markdown, and generated essays in code editors (Monaco Editor) or document frames.

---

## 5. UI Elements & Micro-Animations

- **Interactive Hovering**: Hover states feature quick color adjustments (e.g. `duration-150 ease-out`).
- **Sidebar Toggle**: Standard slide transitions (`transition-transform` or layout width adjustments).
- **Tabs**: Inline border indicators for switching between *Code Preview*, *Rendered Output*, and *Metadata*.
