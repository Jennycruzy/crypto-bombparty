# Crypto Bomb Party

A real-time multiplayer word game where players race to name cryptocurrency tokens before the bomb explodes. Built on **GenLayer's Intelligent Contracts** and **Optimistic Democracy** consensus mechanism.

## How It Works

Players take turns naming cryptocurrency tokens (names or ticker symbols) that contain a specific letter combination. Each player has 3 lives and a countdown timer per turn. Fail to answer in time or submit an invalid token, and you lose a life. Last player standing wins. Game sessions are capped at 15 minutes.

### GenLayer Integration

This project demonstrates two core GenLayer technologies:

- **Intelligent Contracts** -- The on-chain smart contract uses `gl.exec_prompt` to query an LLM during execution, verifying whether a submitted token is a real cryptocurrency. Unlike traditional smart contracts limited to deterministic logic, GenLayer contracts can reason with AI.

- **Optimistic Democracy** -- When the contract's `validate_token` method is called, multiple validators independently execute the AI prompt and vote on the result. Consensus is reached democratically rather than through simple replication, making the validation resistant to manipulation.

**Deployed Contract Address:**
```
0x6e715b4432038ed8372405fea8d9749a0fdd2293c2bd1145235165751bf59df7
```

## Features

- Real-time multiplayer rooms (up to 15 players)
- Room code sharing for easy join
- 500+ hardcoded tokens with live data from CoinGecko and CoinMarketCap APIs
- 15-minute session timer
- Post-game leaderboard (1st to 15th position by elimination order)
- On-chain session recording via GenLayer
- AI-powered token validation through Intelligent Contracts

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS, shadcn/ui |
| Fonts | Space Grotesk, Space Mono |
| Multiplayer | Next.js API Routes with polling |
| Token Data | CoinGecko API, CoinMarketCap API |
| Blockchain | GenLayer (Intelligent Contracts, Python) |

## Project Structure

```
app/
  api/
    room/route.ts         # Multiplayer room management (create, join, start, poll)
    tokens/route.ts       # Live token fetching from CoinGecko/CoinMarketCap
  layout.tsx              # Root layout with fonts and metadata
  page.tsx                # Entry point
components/
  welcome-screen.tsx      # Username entry, create/join room
  game-lobby.tsx          # Room code sharing, player list, start game
  game-screen.tsx         # Main gameplay with bomb timer and session clock
  game-over.tsx           # Leaderboard and GenLayer showcase
  game-input.tsx          # Token input field
  bomb.tsx                # Animated bomb with fuse
  letter-display.tsx      # Required letter combination display
  player-list.tsx         # Active player list with lives and scores
  used-tokens.tsx         # Previously used tokens display
  crypto-bomb-party.tsx   # Main game orchestrator
hooks/
  use-room.ts             # Room polling hook for real-time multiplayer
  use-tokens.ts           # Live token fetching and caching hook
lib/
  game-state.tsx          # Game state management (React Context + useReducer)
  genlayer.ts             # GenLayer SDK integration and token list
  genlayer-contract.py    # GenLayer Intelligent Contract (deploy in GenLayer Studio)
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
git clone https://github.com/Jennycruzy/v0-crypto-game-build.git
cd v0-crypto-game-build
npm install
```

### Running Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables (Optional)

| Variable | Description | Required |
|----------|-------------|----------|
| `COINMARKETCAP_API_KEY` | CoinMarketCap API key for additional token data | No |

The GenLayer contract address is hardcoded in `lib/genlayer.ts`. CoinGecko works without an API key.

## GenLayer Contract Deployment

The contract is already deployed, but if you need to redeploy:

1. Open [GenLayer Studio](https://studio.genlayer.com)
2. Paste the contents of `lib/genlayer-contract.py`
3. Set constructor parameter `initial` to `{}`
4. Select **Leader Only** execution mode
5. Deploy and copy the new contract address
6. Update the address in `lib/genlayer.ts`

### Contract Methods

| Method | Type | Description |
|--------|------|-------------|
| `record_session` | write | Records a completed game session on-chain |
| `validate_token` | write | AI-powered token validation using `gl.exec_prompt` |
| `get_session` | view | Reads a specific session from the blockchain |
| `get_global_leaderboard` | view | Reads all-time winner data |
| `get_session_count` | view | Returns total recorded sessions |

## Deployment

### Vercel

1. Push the repository to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import the repository
4. Optionally add `COINMARKETCAP_API_KEY` in Environment Variables
5. Deploy

## Game Rules

1. **Join** -- Enter a username, then create a room or join with a room code
2. **Play** -- When it is your turn, type a cryptocurrency name or ticker that contains the displayed letters
3. **Survive** -- Answer before the bomb timer runs out. Wrong or slow answers cost a life
4. **Win** -- Last player standing wins. The session ends after 15 minutes if no one is eliminated

## Author

**jennycruzy**

## License

MIT
