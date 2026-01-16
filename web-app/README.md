# Lexicognition Viva Voce Web Application

A Next.js frontend for the AI-powered research paper examination system.

## Features

- **PDF Upload**: Upload research papers for examination
- **Dynamic Questions**: AI-generated questions based on paper content
- **Real-time Evaluation**: RAG-based answer evaluation with scoring
- **Professional UI**: Clean, academic-focused design
- **Complete Integration**: Fully connected to FastAPI backend

## Quick Start

### Prerequisites
- Node.js 18+ 
- FastAPI backend running on port 8000

### Installation
```bash
npm install
```

### Development
```bash
# Ensure backend is running first
npm run dev
```

Open [http://localhost:3000/viva](http://localhost:3000/viva)

## Project Structure

```
├── app/viva/page.tsx          # Main examination page
├── components/
│   ├── IngestionView.tsx      # File upload interface
│   ├── VivaRoomView.tsx       # Question & answer interface
│   └── ResultView.tsx         # Results display
├── hooks/useVivaSession.ts    # Session state management
├── lib/api.ts                 # Backend API integration
└── .env.local                 # Environment configuration
```

## API Integration

The frontend connects to the FastAPI backend via:
- Direct HTTP calls to `http://localhost:8000`
- TypeScript interfaces matching backend models
- Complete session lifecycle management

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NODE_ENV=development
```

## Build

```bash
npm run build
npm start
```