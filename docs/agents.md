# Suite21 - Agent Developer Guide

## 🎯 Project Overview

Suite21 is a modern, multiplayer blackjack web application with a minimal dark theme UI, real-time gameplay, and social features.

**Stack:** React + Vite + Supabase + CSS
**Design:** Pure black (#000000) minimal theme, mobile-first
**Features:** Single-player, multiplayer rooms, friends, store, statistics

---

## 📐 Architecture

### Frontend Structure
```
src/
├── components/          # Reusable UI components
│   ├── Card.jsx        # Minimal centered card (number + suit only)
│   ├── Hand.jsx        # Horizontal card layout with overlap
│   ├── Table.jsx       # Main game table with sound/overlay
│   ├── PlayerRow.jsx   # Multiplayer player avatars
│   ├── HelpModal.jsx   # Game rules modal
│   ├── GameResultOverlay.jsx # Win/loss overlay
│   └── NavBar.jsx      # Bottom icon navigation
├── pages/              # Full page components
│   ├── Lobby.jsx       # Home with balance + game modes
│   ├── Profile.jsx     # User stats + win rates
│   ├── Store.jsx       # Chest purchases + daily rewards
│   ├── Friends.jsx     # Friend list
│   ├── Rooms.jsx       # Multiplayer room list
│   └── Settings.jsx    # Settings with toggles
├── hooks/              # Custom React hooks
│   ├── useBlackjack.js # Single-player game logic
│   └── useMultiplayerBlackjack.js # Multiplayer logic
├── context/            # React context providers
│   └── UserContext.jsx # Global user state
├── utils/              # Utility functions
│   ├── settingsManager.js # localStorage persistence
│   └── soundManager.js    # Audio + vibration
└── styles/
    └── variables.css   # Design tokens
```

---

## 🗄️ Database Schema (Supabase)

### Tables

#### `game_stats` (User Profiles)
```sql
game_stats {
  player_id: UUID PRIMARY KEY
  username: TEXT UNIQUE NOT NULL
  phone: TEXT UNIQUE NOT NULL
  avatar: TEXT DEFAULT '😎'
  bankroll: INTEGER DEFAULT 1000
  games_played: INTEGER DEFAULT 0
  games_won: INTEGER DEFAULT 0
  created_at: TIMESTAMP
  last_login: TIMESTAMP
}
```

**Purpose:** Stores user accounts and game statistics

#### `game_rooms` (Multiplayer Rooms)
```sql
game_rooms {
  id: UUID PRIMARY KEY
  name: TEXT NOT NULL
  host_id: UUID REFERENCES game_stats(player_id)
  min_bet: INTEGER DEFAULT 5
  is_private: BOOLEAN DEFAULT FALSE
  status: TEXT DEFAULT 'WAITING' -- WAITING, PLAYING, FINISHED
  created_at: TIMESTAMP
}
```

**Purpose:** Multiplayer game room metadata

#### `room_players` (Room Participants)
```sql
room_players {
  room_id: UUID REFERENCES game_rooms(id)
  player_id: UUID REFERENCES game_stats(player_id)
  seat_position: INTEGER
  bankroll_in_room: INTEGER
  joined_at: TIMESTAMP
  PRIMARY KEY (room_id, player_id)
}
```

**Purpose:** Tracks players in each room

#### `friendships` (Friend Connections)
```sql
friendships {
  player1_id: UUID REFERENCES game_stats(player_id)
  player2_id: UUID REFERENCES game_stats(player_id)
  status: TEXT DEFAULT 'PENDING' -- PENDING, ACCEPTED
  created_at: TIMESTAMP
  PRIMARY KEY (player1_id, player2_id)
}
```

**Purpose:** Friend relationships

---

## 🎨 UI Design System

### Color Palette
```css
/* Pure Black Theme */
--bg-dark: #000000        /* Main background */
--bg-elevated: #0a0a0a    /* Cards, panels */
--bg-surface: #141414     /* Inputs, buttons */

/* Text */
--text-primary: #FFFFFF   /* Main text */
--text-secondary: #666666 /* Muted text */
--text-dim: #404040       /* Disabled */

/* Accents */
--accent-green: #4ade80   /* Primary actions, win */
--accent-mint: #86efac    /* Hover states */
--accent-blue: #3b82f6    /* Info */
--accent-purple: #a855f7  /* Premium */
--accent-red: #ef4444     /* Loss, errors */
--brand-gold: #fbbf24     /* Highlights */

/* Cards */
--card-white: #FFFFFF     /* Card face */
--card-dark: #1a1a1a      /* Card back */
```

### Typography
```css
/* Fonts */
--font-sans: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif
--font-mono: 'SF Mono', 'Consolas', 'Monaco', monospace

/* Sizes */
Balance display: 3.5rem (56px)
Page titles: 2rem (32px)
Headings: 1.5rem (24px)
Body: 1rem (16px)
Small: 0.85rem (14px)
Tiny: 0.7rem (12px)
```

### Spacing Scale
```css
--space-xs: 4px
--space-sm: 8px
--space-md: 16px
--space-lg: 24px
--space-xl: 32px
```

### Border Radius
```css
--radius-sm: 4px   /* Buttons */
--radius-md: 8px   /* Cards, panels */
--radius-pill: 999px /* Avatars */
```

---

## 📱 UI Wireframes

### Mobile Layout (< 1024px)

#### Lobby Page
```
┌─────────────────────┐
│  Suite21      ⚙️   │ ← Header
├─────────────────────┤
│                     │
│    🪙 Balance       │ ← Large (3.5rem)
│      1,005          │
│     TOKENS          │
│                     │
├─────────────────────┤
│ ┌─────────────────┐ │ ← Game Mode Cards
│ │ 🎮 Cash Games   │ │   (3 cards stacked)
│ │ Min ₮5          │ │
│ └─────────────────┘ │
│ ┌─────────────────┐ │
│ │ 🏆 Tournaments  │ │
│ │ Min ₮25         │ │
│ └─────────────────┘ │
│ ┌─────────────────┐ │
│ │ 💎 High Stakes  │ │
│ │ Min ₮100        │ │
│ └─────────────────┘ │
├─────────────────────┤
│ Weekly Leaderboard  │ ← Top 3 players
│ 👤 user1   ₮12,000 │   (horizontal scroll)
│ 👤 user2   ₮10,500 │
│ 👤 user3    ₮9,800 │
└─────────────────────┘
│🏠 🚪 👥 🛍️ 👤     │ ← Bottom Nav (icons only)
└─────────────────────┘
```

#### Game Table
```
┌─────────────────────┐
│ ACCURACY: 100%  ?  │ ← Header + Help
├─────────────────────┤
│                     │
│      DEALER         │ ← Dealer Zone
│   ┌──┐ ┌──┐        │   (centered)
│   │K │ │  │        │   Horizontal cards
│   │♥│ │░░│        │   with overlap
│   └──┘ └──┘        │
│        10          │
│                     │
├─────────────────────┤
│       YOU           │ ← Player Zone
│   ┌──┐ ┌──┐ ┌──┐   │   (centered)
│   │4 │ │3 │ │5 │   │
│   │♣│ │♦│ │♣│   │
│   └──┘ └──┘ └──┘   │
│        12          │
│                     │
├─────────────────────┤
│ TOKENS: ₮995  ₮5   │ ← Bottom Stats
├─────────────────────┤
│ ┌─────┐  ┌────────┐│ ← Controls (fixed)
│ │ HIT │  │ STAND ││ │   (above navbar)
│ └─────┘  └────────┘│
└─────────────────────┘
│🏠 🚪 👥 🛍️ 👤     │ ← Bottom Nav
└─────────────────────┘
```

#### Profile Page
```
┌─────────────────────┐
│      Profile        │
├─────────────────────┤
│       ┌───┐         │ ← Avatar
│       │ 👤│●        │   (with status)
│       └───┘         │
│      krura          │ ← Username
├─────────────────────┤
│ ┌────┐ ┌────┐ ┌────┐│ ← Stats Cards
│ │🎮  │ │🏆  │ │💰  ││   (3 columns)
│ │ 42 │ │ 28 │ │₮1k ││
│ │Game│ │Wins│ │Bank││
│ └────┘ └────┘ └────┘│
├─────────────────────┤
│   Win Rate          │
│ ┌───────────────┐   │ ← Circular Stats
│ │  ◯ 67%  ◯ 33% │   │   (donut charts)
│ │  Win    Loss  │   │
│ └───────────────┘   │
└─────────────────────┘
│🏠 🚪 👥 🛍️ 👤     │
└─────────────────────┘
```

#### Store Page
```
┌─────────────────────┐
│      Store          │
├─────────────────────┤
│ Daily Rewards       │
│ ┌─┐ ┌─┐ ┌─┐ ┌─┐ ┌─┐│ ← 5 daily boxes
│ │🎁│ │🎁│ │🎁│ │🔒│ │🔒││
│ └─┘ └─┘ └─┘ └─┘ └─┘│
├─────────────────────┤
│ Chests (₮1,005)     │
│ ┌────┐┌────┐┌────┐ │ ← 3-column grid
│ │📦  ││📦  ││📦  │ │
│ │Wood││Silv││Gold│ │
│ │₮50 ││₮250││₮1k │ │
│ └────┘└────┘└────┘ │
├─────────────────────┤
│ Buy Chips           │
│ ┌────┐┌────┐┌────┐ │ ← 3-column grid
│ │🪙  ││🪙  ││🪙  │ │
│ │100k││ 1M ││ 4M │ │
│ │$099││$499││$999│ │
│ └────┘└────┘└────┘ │
└─────────────────────┘
│🏠 🚪 👥 🛍️ 👤     │
└─────────────────────┘
```

#### Settings Page
```
┌─────────────────────┐
│ ← Settings          │ ← Back button
├─────────────────────┤
│ Sound         [✓■] │ ← Toggle ON
│ Vibration     [ ○] │ ← Toggle OFF
├─────────────────────┤
│ Username  krura  › │ ← List items
│ Send email       › │   with chevrons
│ Discord          › │
│ Share app        › │
│ Hand rankings    › │
│ Privacy          › │
├─────────────────────┤
│ Sign out         › │
├─────────────────────┤
│   Suite21 v1.0     │ ← Version
└─────────────────────┘
│🏠 🚪 👥 🛍️ 👤     │
└─────────────────────┘
```

---

## 🎮 Game Logic Flow

### Single Player

1. **BETTING** → User places chips
2. **DEALING** → Deal 2 cards each
3. **PLAYING** → Player decisions (Hit/Stand)
4. **DEALER_TURN** → Dealer auto-plays
5. **RESOLUTION** → Determine winner
6. **RESET** → Clear for next round

### Multiplayer

1. **WAITING** → Players join room
2. **BETTING** → All players bet
3. **PLAYING** → Turn-based play
4. **DEALER_TURN** → Dealer reveals
5. **RESOLUTION** → Payouts
6. **WAITING** → Back to lobby

---

## 🔊 Sound System

### Sound Effects
```javascript
soundManager.play('cardFlip')    // On Hit
soundManager.play('buttonClick') // On Stand
soundManager.play('chipPlace')   // On Bet
soundManager.play('win')         // On Win
soundManager.play('lose')        // On Loss
```

### Vibration Patterns
```javascript
soundManager.vibrate([10])       // Quick tap
soundManager.vibrate([50, 50, 50]) // Win celebration
soundManager.vibrate([100])      // Loss
```

### Settings Integration
- Sounds respect `settingsManager.get('sound')`
- Vibration respects `settingsManager.get('vibration')`
- Persisted to localStorage

---

## 📝 Component Patterns

### Page Component Template
```javascript
import React from 'react';
import { useUser } from '../context/UserContext';
import './PageName.css';

const PageName = () => {
    const { user } = useUser();
    
    return (
        <div className="page-name">
            {/* Content */}
        </div>
    );
};

export default PageName;
```

### With Sound Effects
```javascript
import { soundManager } from '../utils/soundManager';

const handleAction = () => {
    soundManager.play('buttonClick');
    soundManager.vibrate([10]);
    // Action logic
};
```

### With localStorage
```javascript
import { settingsManager } from '../utils/settingsManager';

const [value, setValue] = useState(settingsManager.get('key'));

useEffect(() => {
    settingsManager.set('key', value);
}, [value]);
```

---

## 🧪 Testing Guide

### Manual Testing Checklist

**Login Flow:**
- [ ] New user signup (phone + username)
- [ ] Returning user login (phone only)
- [ ] Avatar selection works
- [ ] Session persistence

**Navigation:**
- [ ] All 5 tabs clickable
- [ ] Active tab highlighted
- [ ] User avatar shows in Profile tab

**Game Play:**
- [ ] Bet placement works
- [ ] Cards deal horizontally
- [ ] Hit/Stand functional
- [ ] Win/loss detection
- [ ] GameResultOverlay shows
- [ ] Sound effects play
- [ ] Vibration works

**Settings:**
- [ ] Toggles save to localStorage
- [ ] Sound toggle works
- [ ] Vibration toggle works
- [ ] Menu items clickable

**Store:**
- [ ] Daily rewards claimable
- [ ] Chest purchase flow
- [ ] Confirmation modal
- [ ] Bankroll updates

**Multiplayer:**
- [ ] Create room
- [ ] Join room
- [ ] Player list shows
- [ ] Turn-based play

---

## 🚀 Deployment

### Build Command
```bash
npm run build
```

### Environment Variables (Netlify)
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_KEY=your_supabase_anon_key
```

### Netlify Configuration
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## 🐛 Common Issues

### Build Errors

**Issue:** Case-sensitive import failures
**Fix:** Match exact filename case (Linux builds are case-sensitive)

```javascript
// ❌ Wrong
import NavBar from './components/Navbar';

// ✅ Correct
import NavBar from './components/NavBar';
```

**Issue:** Missing soundManager
**Fix:** Ensure import path is correct
```javascript
import { soundManager } from '../utils/soundManager';
```

### Runtime Errors

**Issue:** GameResultOverlay not showing
**Fix:** Check message detection logic
```javascript
useEffect(() => {
    if (message?.includes('WIN')) {
        setGameResult({ type: 'WIN', amount });
    }
}, [message]);
```

---

## 📚 Key Files Reference

| File | Purpose | Key Features |
|------|---------|--------------|
| **Table.jsx** | Main game | Sound, overlay, gestures |
| **Hand.jsx** | Card display | Horizontal overlap |
| **NavBar.jsx** | Navigation | Icon-only mobile |
| **Settings.jsx** | Preferences | localStorage toggles |
| **Store.jsx** | Shop | Purchase flow |
| **soundManager.js** | Audio | Respects settings |
| **settingsManager.js** | Persistence | localStorage wrapper |

---

## 💡 Development Tips

1. **Always test on mobile viewport** - Primary target is mobile
2. **Use settingsManager** - Don't access localStorage directly
3. **Add sounds to actions** - Enhances UX significantly
4. **Follow color system** - Use CSS variables not hardcoded colors
5. **Test case sensitivity** - Use exact filename casing
6. **Keep cards minimal** - Just number + suit centered
7. **Icon-only nav on mobile** - Text labels only on desktop

---

## 📊 Project Status

**Completion: 100%** ✅

All features implemented, tested, and deployed!
