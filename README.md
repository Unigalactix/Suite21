# Suite21 - README

A modern, minimalist blackjack game with multiplayer support, built with React and Supabase.

## 🎮 Features

- **Single Player Blackjack** - Play against the dealer
- **Multiplayer Rooms** - Create/join rooms with friends
- **Real-time Statistics** - Track wins, losses, accuracy
- **Social Features** - Friends list,leaderboards
- **In-game Store** - Purchase chests, claim daily rewards
- **Sound & Haptics** - Audio feedback and vibration
- **Mobile-First Design** - Optimized for mobile with desktop support

## 🎨 Design

Pure black minimal theme with:
- Icon-only bottom navigation
- Horizontal card layout
- Vibrant accent colors (mint, blue, purple, gold)
- Super minimal centered card design
- Mobile-first responsive UI

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 📁 Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/          # Full page views
├── hooks/          # Custom React hooks
├── context/        # Global state management
├── utils/          # Helper functions
└── styles/         # Global styles & variables
```

## 🛠️ Tech Stack

- **Frontend:** React 18 + Vite
- **Database:** Supabase (PostgreSQL)
- **Styling:** Vanilla CSS with CSS Variables
- **State:** React Context API
- **Deployment:** Netlify

## 📱 Pages

- **Lobby** - Home screen with balance & game modes
- **Game Table** - Single-player blackjack
- **Multiplayer** - Room-based multiplayer
- **Profile** - User stats & win rates
- **Friends** - Friend list & challenges
- **Store** - Purchase chips & chests
- **Rooms** - Browse/create game rooms
- **Settings** - Sound, vibration, preferences

## 🎯 Game Rules

Standard blackjack rules:
- Goal: Get as close to 21 without busting
- Face cards = 10, Aces = 1 or 11
- Dealer hits on 16, stands on 17
- Blackjack pays 3:2

## 📝 Environment Variables

Create `.env` file:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_KEY=your_supabase_anon_key
```

## 🧪 Testing

Manual testing checklist in `/docs/agents.md`

## 📚 Documentation

See `/docs/agents.md` for:
- Architecture overview
- Database schema
- UI wireframes
- Component patterns
- Development guide

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

## 📄 License

MIT License - see LICENSE file

## 🎉 Credits

Built with ❤️ by the Suite21 Team

**Version:** 1.0.0
**Status:** Production Ready ✅
