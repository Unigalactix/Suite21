# Suite21 ♠️

**Suite21** is an ultra-premium multiplayer blackjack platform combining minimalist fintech aesthetics with real-time social gaming. Play solo, challenge friends, or join global tables - all with a persistent token economy and cloud sync.

## 🎮 Live Demo
**[Play Suite21 on Netlify](https://suite21.netlify.app/)**

---

## ✨ Core Features

### 🃏 **Premium Single-Player**
- **Ultra-Minimalist Design**: Glassmorphic UI with multi-layer shadows
- **Smart Chip System**: Metallic gradients (₮500 is GOLD!)
- **3D Button Feedback**: Tactile press animations
- **Persistent Profiles**: Phone login + custom emoji avatars
- **Cross-Device Sync**: Bankroll follows you (Offline + Cloud)

### 👥 **Multiplayer Rooms**
- **Create Private Rooms**: Invite friends for exclusive games
- **Public Tables**: Join open games instantly
- **Turn-Based Gameplay**: Take turns against the dealer
- **Real-Time Sync**: See every action live via WebSockets
- **4-Player Seats**: Host + 3 guests maximum

### 🤝 **Friends System**
- **Player Search**: Find by username or phone number
- **Friend Requests**: Send/accept/manage connections
- **Private Invites**: Invite friends to your rooms
- **Status Indicators**: See who's online

### 🎨 **Premium Visual Enhancements**
- **Glassmorphism**: Frosted glass navbar
- **Card Animations**: Spring bounce effect on deal
- **Typography**: Inter (300/400/600/900) + JetBrains Mono
- **Color Layering**: 4-depth shadow system
- **Haptic Feedback**: Vibrations on mobile (chips, cards)
- **Avatar Glow**: Pulsing effect on profile
- **Safe Area Insets**: Notch support for modern phones

---

## 📸 Screenshots

### The Lobby
Multi-table selection with lift animations
![Lobby Screen](/screenshots/lobby.png)

### Solo Gameplay  
Distraction-free blackjack with metallic chips
![Table Screen](/screenshots/table.png)

### Multiplayer Room
Turn-based play with real-time updates
![Multiplayer Room](/screenshots/multiplayer.png)

### Friends Management
Search, add, and manage your network
![Friends Screen](/screenshots/friends.png)

### Profile & Stats
Track your performance with visual heatmaps
![Profile Screen](/screenshots/profile.png)

---

## 🛠 Tech Stack

**Frontend:**
- React 18 (Vite 4)
- React Router 6
- Context API for state

**Styling:**
- Vanilla CSS with CSS Variables
- Custom animations & keyframes
- Responsive Flexbox/Grid

**Backend & Data:**
- Supabase (PostgreSQL)
- Row Level Security (RLS)
- Real-time subscriptions
- LocalStorage fallback

**Features:**
- PWA support (offline capable)
- Web Audio API (sound effects)
- Haptic API (mobile vibration)
- Intersection Observer (progressive loading)

---

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/suite21.git
cd suite21
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment
Create `.env` file:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### 4. Set Up Database
Run SQL migrations in Supabase dashboard:
```bash
# Located in: sql/CREATE_MULTIPLAYER_TABLES.sql
```

This creates 4 tables:
- `game_stats` - Player profiles
- `friends` - Friend relationships
- `rooms` - Game sessions  
- `room_players` - Seat assignments

### 5. Run Development Server
```bash
npm run dev
```
Opens at `http://localhost:5173`

### 6. Build for Production
```bash
npm run build
npm run preview  # Test production build
```

---

## 📂 Project Structure

```
Suite21/
├── src/
│   ├── components/      # UI Components
│   │   ├── NavBar.jsx       (Glassmorphic navigation)
│   │   ├── Card.jsx         (Playing card with animation)
│   │   ├── Chip.jsx         (Metallic gradient chips)
│   │   ├── RoomLobby.jsx    (Multiplayer lobby)
│   │   └── ErrorBoundary.jsx
│   ├── pages/          # Route pages
│   │   ├── Lobby.jsx        (Table selection)
│   │   ├── Friends.jsx      (Player search & management)
│   │   ├── Rooms.jsx        (Room browser)
│   │   ├── MultiplayerTable.jsx  (Turn-based gameplay)
│   │   ├── Profile.jsx      (Stats & history)
│   │   └── Store.jsx        (Token purchases)
│   ├── hooks/          # Custom React hooks
│   │   └── useMultiplayerBlackjack.js
│   ├── engine/         # Game logic
│   │   ├── BlackjackEngine.js  (Core game rules)
│   │   └── SoundManager.js     (Audio + Haptics)
│   ├── context/        # Global state
│   │   └── UserContext.jsx
│   ├── styles/         # Global CSS
│   │   ├── variables.css   (Color system)
│   │   └── animations.css  (Keyframes)
│   └── supabaseClient.js   # Database API
├── sql/                # Database migrations
└── public/             # Static assets
```

---

## 🎲 Game Rules

- **Blackjack pays 3:2**
- **Dealer stands on 17**
- **Tokens (₮)** are the platform currency
- **Multiplayer:** Players take turns, dealer plays last
- **Room Capacity:** Maximum 4 players per room
- **Betting:** Each room has a minimum bet (₮5/25/100/500)

---

## 🔧 Development Workflow

### Run Tests
```bash
# Manual testing checklist
See: /docs/testing_guide.md
See: /docs/premium_testing_guide.md
```

### Database Schema
```bash
# View complete schema documentation
See: /docs/database_schema.md
```

### Add New Features
1. Update `task.md` checklist
2. Implement feature
3. Update relevant `.css` files
4. Test in local dev server
5. Update this README

---

## 📱 Mobile Support

**Optimizations:**
- Touch targets: Minimum 44x44px
- Safe area insets for notched devices
- Haptic feedback on actions
- Responsive typography
- Gesture-friendly controls

**PWA Features:**
- Offline gameplay (solo mode)
- Add to home screen
- App-like experience

---

## 🎨 Visual Design System

**Colors:**
- Pure Black `#000` - Base layer
- Elevated `#111` - Cards/Modals
- Surface `#1a1a1a` - Interactive elements

**Accents:**
- Emerald `#10b981` - Wins
- Ruby `#ef4444` - Losses/Bust
- Gold `#f59e0b` - Special actions

**Typography:**
- Headers: Inter 900 (ultra-bold)
- Body: Inter 400
- Numbers: JetBrains Mono (tabular)

**Animations:**
- Card landing: 0.4s spring bounce
- Button press: 0.15s ease
- Chip pulse: 0.2s cubic-bezier

---

## 🔐 Security

- **Password Hashing**: bcrypt with salt
- **Row Level Security**: Supabase RLS policies
- **Friend Privacy**: Bidirectional relationships only
- **Room Access**: Private rooms require friendship
- **No sensitive data**: Phone numbers hashed in display

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 🙏 Acknowledgments

- **Design Inspiration**: Robinhood, Stripe, Linear
- **Icons**: Emoji (native)
- **Fonts**: Google Fonts (Inter, JetBrains Mono)
- **Backend**: Supabase for real-time infrastructure

---

**Created for the Future of Social Gaming** 🎮✨

