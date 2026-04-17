# Interview Me

A voice-based mock interview app built with Next.js (App Router), Deepgram API, and browser SpeechSynthesis. Practice interviews out loud and get instant transcriptions.

## Features

- **Role Selection**: Choose from 7 different roles (Product Designer, Frontend Developer, Product Manager, Data Analyst, Data Scientist, Social Media Manager, Graphic Designer)
- **Voice Interview**: Hear interview questions read aloud using browser SpeechSynthesis
- **Audio Recording**: Record your answers with the browser's MediaRecorder API
- **Instant Transcription**: Get transcriptions using Deepgram's speech-to-text API
- **Interview Results**: Get a job offer decision and salary range at the end
- **Minimal Design**: Black and white typography-focused UI

## Tech Stack

- **Framework**: Next.js (App Router) with TypeScript
- **Styling**: Tailwind CSS
- **Speech-to-Text**: Deepgram API
- **Text-to-Speech**: Browser SpeechSynthesis API
- **Audio Recording**: MediaRecorder API

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set up Deepgram API Key

Get your API key from [Deepgram Console](https://console.deepgram.com/)

Update `.env.local`:

```env
DEEPGRAM_API_KEY=your_deepgram_api_key_here
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
interview-me/
├── app/
│   ├── page.tsx                 # Home page with role selection
│   ├── interview/page.tsx       # Interview interface
│   ├── api/transcribe/route.ts # Deepgram transcription API
│   ├── globals.css             # Global styles
│   └── layout.tsx              # Root layout
├── lib/
│   ├── questions.ts            # Interview questions per role
│   └── salary.ts               # Salary ranges and utilities
├── .env.local                  # Environment variables (not in git)
└── package.json
```

## How It Works

1. **Home Page**: User selects a role
2. **Interview Flow**:
   - App speaks the question
   - User clicks "Start Recording" to answer
   - User clicks "Stop Recording" when done
   - Deepgram transcribes the audio
   - User's transcription is displayed
   - User clicks "Next Question" to proceed
3. **Results**: After 5 questions, app generates an offer decision and salary range, then speaks the result

## Environment Variables

```env
DEEPGRAM_API_KEY=your_api_key_here
```

## UI States

- **Recording**: Shows "Listening…" while recording
- **Thinking**: Shows "Thinking…" during transcription
- **Speaking**: Shows "Speaking…" while question is being read
- **Interview Complete**: Shows result with offer/no offer and salary range

## Features

### Interview Questions

Each role has 5 unique questions stored in `/lib/questions.ts`.

### Salary Ranges (in Nigerian Naira)

- Data Scientist: ₦6M – ₦12M
- Frontend Developer: ₦4M – ₦9M
- Product Manager: ₦5M – ₦10M
- Product Designer: ₦3M – ₦8M
- Data Analyst: ₦3M – ₦7M
- Social Media Manager: ₦2M – ₦5M
- Graphic Designer: ₦2M – ₦4M

### Design System

- **Colors**: Pure Black (#000000) and White (#FFFFFF) only
- **Typography**: Bold headings, light subtitles
- **Borders**: 2px solid black borders on buttons
- **Layout**: Centered, mobile-first responsive design
- **No**: Gradients, shadows, or complex styling

## Browser Support

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (test audio recording)

## Limitations

- Requires HTTPS or localhost for microphone access
- Deepgram API key must be configured
- Works best on devices with microphones
- Audio quality affects transcription accuracy

## Development

### Build

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## License

MIT
