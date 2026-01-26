# Agent Guidelines: Suite21

This document serves as the primary knowledge base and rule set for any AI Agent or Developer working on the **Suite21** codebase. Follow these guidelines strictly to maintain the project's high standards of comprehensive design and stability.

## 1. Project Identity & Philosophy

**"The Anti-Casino"**
*   **Aesthetic**: Fintech, Premium, Dark Mode.
*   **Colors**: Pure Black (`#000`), Dark Gray (`#1a1a1a`), White Text.
*   **Forbidden**: Green felt tables, skeuomorphic wood textures, cartoonish avatars, or bright "casino" gold.
*   **Atmosphere**: Serious, analytical, high-stakes finance. Think "Bloomberg Terminal meets Blackjack".

## 2. Technology Stack Rules

### Frontend
*   **Framework**: React (Vite).
*   **Styling**: **Vanilla CSS** only (`.css` files alongside components).
    *   *Why?* To maintain granular control over variables and animations without framework overhead.
    *   *Rule*: Do NOT introduce Tailwind or Styled Components.
*   **Icons**: No external libraries (FontAwesome/Lucide) unless approved. Use simple SVG or Emoji avatars (`😎`, `🤖`) to keep bundle size micro.

### Architecture
*   **State Management**: `React Context` + `Custom Hooks`.
    *   `useBlackjack.js`: The central "Brain" of the game loop.
    *   `UserContext.jsx`: Handles Auth, Bankroll, and Cloud Sync.
*   **Game Engine**: `src/engine/BlackjackEngine.js`. Pure Logic class, decoupled from UI.
*   **Audio**: `SoundManager.js`. Use the `Web Audio API` (Oscillators/Buffers). Do not load external `.mp3` files.

### Data & Backend
*   **Hybrid Sync**:
    *   **Primary**: `LocalStorage` (Zero latency, works offline).
    *   **Secondary**: `Supabase` (Async background sync for persistence).
*   **Guest Mode**: IDs starting with `guest_` are LocalStorage ONLY. Never send them to the cloud.

## 3. Important File Structures

*   `src/engine/`: Pure JS logic (Deck, Rules, Sound). No React code here.
*   `src/components/`: Reusable UI (Card, Hand, HUD).
*   `src/pages/`: Full screen views (Lobby, Profile).
*   `src/hooks/`: React glue code (useBlackjack).
*   `docs/`: Documentation and Reports.
*   `sql/`: Database migrations.

## 4. Coding Conventions

1.  **"Premium" Visuals**: Always use `box-shadow` and `linear-gradient` to create depth. Flat UI is too cheap; Material Design is too generic.
2.  **Sound**: Audio should be "Subtle". Use low-pass filters on noise for card slides. Avoid high-pitch sine waves.
3.  **Responsiveness**: The app is Mobile-First Vertical. Always test Flexbox layouts on narrow widths.
4.  **Error Handling**: Never crash the app. Wrap Async calls in `try/catch`. If Supabase fails, fallback to LocalStorage silently.

## 5. Development Workflow

1.  **Task First**: Always read `task.md` before starting work.
2.  **Plan**: Update `implementation_plan.md` for big features.
3.  **Verify**: Build and play a full hand before marking a task complete.
4.  **Clean Up**: Modularize code. Keep components under 200 lines if possible.

---
*Created by Antigravity Agent, 2026. Maintain this standard.*
