# FanPulse — Live Sports Experience Enhancement Platform

A production-ready platform that enhances how users experience live sporting events beyond passive viewing, built for the Google / Hack2Skill hackathon.

## 🎯 Problem Statement

Design a system that enhances how users experience live sporting events beyond passive viewing.

## ✨ Key Features

### Real-Time AI Commentary
- **Live Commentary Generator**: Auto-refreshing AI-powered commentary every 60 seconds
- **Tactical Analysis**: Deep insights into team strategies and player performance
- **Momentum Tracking**: Visual representation of match momentum shifts
- **Multi-turn Q&A**: Interactive chat assistant for fan questions

### Live Fan Engagement
- **Real-time Polls**: Live voting with Firebase Realtime Database synchronization
- **Crowd Sentiment**: Emoji reactions with burst animations and sentiment graphs
- **Match Feed**: Live event log with goals, cards, substitutions, and key moments
- **Viewer Counter**: Real-time count of fans watching the match

### Video Integration
- **Live Streams**: YouTube Data API integration for live match streams
- **Highlights Library**: Curated highlight reels from recent matches
- **Smart Caching**: Optimized video search with session storage

### Stadium Experience
- **Stadium Finder**: Google Maps integration for stadium search
- **Nearby Fan Zones**: Discover bars and restaurants near stadiums
- **Geolocation**: "Near Me" feature for local stadium discovery

### Multilingual Support
- **10 Languages**: EN, HI, ES, FR, PT, AR, DE, ZH, JA, KO
- **Google Translate API**: Real-time commentary translation
- **RTL Support**: Proper layout for Arabic language

### Audio Commentary
- **Text-to-Speech**: Google Cloud TTS for AI commentary narration
- **Voice Selection**: Language-matched neural voices
- **Waveform Animation**: Visual audio playback indicator

## 🛠️ Tech Stack

- **Frontend**: React 19 + Vite + TypeScript
- **Styling**: Tailwind CSS
- **Testing**: Vitest + React Testing Library (48 tests passing)
- **Charts**: Recharts for data visualization

## 🔌 Google Services Integration

| Service | Purpose | Integration |
|---------|---------|-------------|
| **Google Gemini API** | Live commentary + Q&A + post-match analysis | @google/generative-ai SDK |
| **Firebase Realtime Database** | Live polls + reactions + match feed | Firebase SDK |
| **Firebase Auth** | Fan profiles + vote tracking | firebase/auth |
| **Google Maps JavaScript API** | Stadium finder + fan zones | @googlemaps/js-api-loader |
| **YouTube Data API v3** | Live streams + highlights | REST API |
| **Google Cloud Text-to-Speech** | AI commentary audio | REST API |
| **Google Translate API** | 10-language support | REST API |

## 📁 Project Structure

```
src/
├── __tests__/
│   ├── sportsUtils.test.ts      # 33 utility function tests
│   └── components.test.tsx       # 15 component tests
├── components/
│   ├── ScoreHeader.tsx           # Live score display
│   ├── MomentumBar.tsx           # Visual momentum indicator
│   ├── CommentaryTicker.tsx      # Animated AI commentary
│   ├── MatchFeed.tsx             # Live event feed
│   ├── PollCard.tsx              # Basic poll component
│   ├── FanPollCard.tsx           # Firebase-integrated poll
│   ├── ReactionBar.tsx           # Emoji reactions
│   ├── SentimentGraph.tsx        # Recharts sentiment visualization
│   ├── ChatAssistant.tsx         # Gemini Q&A interface
│   ├── VideoCard.tsx             # YouTube video card
│   ├── VideoLibrary.tsx          # Video grid with tabs
│   ├── StadiumMap.tsx            # Stadium search
│   └── MatchSetupForm.tsx        # Match configuration form
├── services/
│   ├── geminiService.ts          # 3 AI modes (Commentary, Q&A, Post-Match)
│   ├── firebaseService.ts        # Realtime DB operations
│   ├── youtubeService.ts         # Video search with caching
│   └── mapsService.ts            # Stadium and venue search
├── utils/
│   ├── sportsUtils.ts            # 14 pure utility functions
│   └── constants.ts              # App-wide constants
└── App.tsx                       # Main application
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Google Cloud Platform account with APIs enabled
- Firebase project configured

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Rahul21sai/FanPulse.git
   cd FanPulse
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Fill in your API keys in `.env`:
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key
   VITE_GOOGLE_MAPS_KEY=your_maps_api_key
   VITE_YOUTUBE_API_KEY=your_youtube_api_key
   VITE_TRANSLATE_API_KEY=your_translate_api_key
   VITE_TTS_API_KEY=your_tts_api_key
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_DATABASE_URL=your_database_url
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

5. **Run tests**
   ```bash
   npm run test
   ```

6. **Build for production**
   ```bash
   npm run build
   ```

## 🧪 Testing

The project includes comprehensive test coverage:

- **48 tests total** (all passing)
- **33 utility function tests**: Input validation, formatting, caching, sanitization
- **15 component tests**: Rendering, user interactions, accessibility

Run tests with:
```bash
npm run test          # Run tests
npm run test:ui       # Run with UI
```

## 🎨 Key Features Implementation

### 1. AI Commentary System (Gemini API)

**Mode A - Live Commentary Generator**
```typescript
const commentary = await generateLiveCommentary(
  homeTeam, awayTeam, score, minute, sport, recentEvent
);
// Returns: commentary, tacticalInsight, momentum, keyMoments, prediction
```

**Mode B - Fan Q&A Assistant**
```typescript
const assistant = new FanQAAssistant();
const answer = await assistant.askQuestion(question, matchContext);
const related = await assistant.getRelatedQuestions(question);
```

**Mode C - Post-Match Analysis**
```typescript
const report = await generatePostMatchReport(
  homeTeam, awayTeam, finalScore, sport, keyEvents, players
);
// Returns: summary, playerRatings, tacticalBreakdown, whatIfScenario
```

### 2. Real-Time Data Flow (Firebase)

```typescript
// Subscribe to live poll updates
const unsubscribe = subscribeToPoll(matchId, pollId, (poll) => {
  // Poll updates in real-time for all users
});

// Subscribe to reactions
subscribeToReactions(matchId, (reactions) => {
  // Reaction counts update live
});

// Subscribe to match feed
subscribeToMatchFeed(matchId, (events) => {
  // New events appear instantly
});
```

### 3. Efficiency Optimizations

- ✅ **Debounced Search**: 400ms delay on YouTube searches
- ✅ **Session Caching**: 5-minute TTL for video searches
- ✅ **React.memo**: Memoized VideoCard, PollCard, ReactionBar
- ✅ **Lazy Loading**: Images with `loading="lazy"`
- ✅ **Cleanup**: All Firebase listeners unsubscribed on unmount
- ✅ **AbortController**: Fetch requests cancellable

### 4. Accessibility Features

- ✅ **WCAG AA Compliant**: 4.5:1 color contrast minimum
- ✅ **Keyboard Navigation**: Full tab navigation support
- ✅ **Screen Reader Support**: ARIA labels on all interactive elements
- ✅ **Live Regions**: `aria-live="polite"` for dynamic content
- ✅ **Skip Links**: "Skip to main content" for keyboard users
- ✅ **Form Validation**: Clear error messages with `aria-describedby`

### 5. Security Measures

- ✅ **Environment Variables**: All API keys in `.env`
- ✅ **Input Sanitization**: XSS prevention on all user inputs
- ✅ **Rate Limiting**: 5-second cooldown on commentary generation
- ✅ **Firebase Rules**: Authenticated writes, public reads
- ✅ **Vote Prevention**: localStorage tracking to prevent double voting

## 📊 Supported Sports

- ⚽ Football
- 🏏 Cricket
- 🏀 Basketball
- 🎾 Tennis
- ⚾ Baseball

## 🌍 Supported Languages

English, Hindi, Spanish, French, Portuguese, Arabic, German, Chinese, Japanese, Korean

## 🏗️ Architecture

```
User Input (Match Setup)
    ↓
Dashboard View (3-Panel Layout)
    ↓
┌─────────────┬──────────────┬─────────────┐
│  LEFT PANEL │ CENTER PANEL │ RIGHT PANEL │
├─────────────┼──────────────┼─────────────┤
│ ScoreHeader │ ChatAssistant│ FanPollCard │
│ MomentumBar │ ReactionBar  │VideoLibrary │
│ Commentary  │SentimentGraph│ StadiumMap  │
│ MatchFeed   │              │             │
└─────────────┴──────────────┴─────────────┘
         ↓              ↓             ↓
    Gemini API    Firebase DB   YouTube API
```

## 🔒 Firebase Realtime Database Rules

```json
{
  "rules": {
    "polls": {
      ".read": true,
      ".write": "auth != null"
    },
    "reactions": {
      ".read": true,
      ".write": true
    },
    "match_feed": {
      ".read": true,
      ".write": "auth != null"
    }
  }
}
```

## 📝 Assumptions

1. Users have stable internet connection for real-time features
2. Firebase Realtime Database is configured with appropriate rules
3. All Google Cloud APIs are enabled and have sufficient quota
4. Match data is manually entered (no live score API integration)
5. One vote per poll per user (tracked via localStorage + Firebase Auth)
6. Commentary auto-refreshes every 60 seconds during live matches
7. YouTube videos are publicly available and searchable
8. Stadiums are searchable via Google Places API

## 🤝 Contributing

This project was built for the Google / Hack2Skill hackathon. Contributions are welcome!

## 📄 License

MIT License - see LICENSE file for details

## 👨‍💻 Author

**Rahul Vudumula**
- GitHub: [@Rahul21sai](https://github.com/Rahul21sai)

## 🙏 Acknowledgments

- Google Cloud Platform for API services
- Firebase for real-time database
- Vite team for the amazing build tool
- React and TypeScript communities

---

**Built with ❤️ for sports fans worldwide**
