# Interview Me - Project Setup and Development

## Quick Start

1. **Configure Deepgram API Key**
   - Get your free API key from [Deepgram Console](https://console.deepgram.com/)
   - Add it to `.env.local`: `DEEPGRAM_API_KEY=your_key_here`

2. **Install and Run**
   ```bash
   npm install  # If not already done
   npm run dev
   ```

3. **Open in Browser**
   - Navigate to `http://localhost:3000`
   - Select a role to start the mock interview

## Project Overview

This is a minimal voice-based mock interview application built with:
- Next.js App Router (TypeScript)
- Tailwind CSS (minimal black/white design)
- Deepgram API for speech-to-text transcription
- Browser SpeechSynthesis API for text-to-speech
- MediaRecorder API for audio recording

## File Structure

```
app/
  page.tsx                    # Home page (role selection)
  interview/page.tsx         # Interview page (main interview flow)
  api/transcribe/route.ts    # Deepgram transcription endpoint
  layout.tsx                 # Root layout
  globals.css               # Global styles

lib/
  questions.ts              # 5 questions per role (7 roles total)
  salary.ts                 # Salary ranges and formatting utilities

.env.local                  # Environment variables (create with your API key)
```

## Features Implemented

✓ Home page with 7 role options
✓ Interview page with question display and progress tracking
✓ Audio recording using MediaRecorder API
✓ Deepgram transcription API integration
✓ Text-to-speech for questions using SpeechSynthesis
✓ Interview completion with job offer/rejection decision
✓ Random salary generation within role-based ranges
✓ Minimal black/white Tailwind CSS design
✓ Mobile-responsive layout
✓ Disabled button states during recording/thinking/speaking

## Development Notes

### State Management
- Uses only `useState` for state management
- UI States: `idle`, `recording`, `thinking`, `speaking`, `interview_complete`
- Tracks: current question index, transcript, recording status, interview results

### Browser APIs Used
- **MediaRecorder**: Records user's audio answers
- **SpeechSynthesis**: Reads interview questions aloud
- **getUserMedia**: Accesses microphone for recording

### API Integration
- POST `/api/transcribe`: Sends audio blob to Deepgram and returns transcript
- Requires valid `DEEPGRAM_API_KEY` environment variable

### UI/UX Flow
1. User selects role → navigates to interview page with role query parameter
2. Question is displayed; user clicks "Play Question" to hear it
3. User clicks "Start Recording" to begin answering
4. User clicks "Stop Recording" to finish; transcription begins ("Thinking…")
5. Transcribed answer is displayed; user clicks "Next Question"
6. Process repeats for all 5 questions
7. After final question, app shows job offer/rejection with salary range

### Design System
- **Colors**: Pure black (#000000) and white (#FFFFFF)
- **Borders**: 2px solid black on interactive elements
- **Typography**: Sans-serif (Geist font from Next.js)
- **Spacing**: Consistent padding and margins
- **Responsive**: Mobile-first, scales up to desktop

## Customization

### Add More Questions
Edit `/lib/questions.ts` and add more questions to role arrays.

### Change Salary Ranges
Edit `/lib/salary.ts` and update `salaryRanges` object.

### Modify Interview Length
Edit `/lib/questions.ts` to add/remove questions (currently 5 per role).

### Adjust UI Delays
Edit `/app/interview/page.tsx`:
- Change "thinking" timeout in `stopRecording()` function
- Modify SpeechSynthesis rate in `useEffect` hooks

## Troubleshooting

### Microphone not working
- Check browser permissions for microphone access
- Ensure you're on localhost or HTTPS
- Check that MediaRecorder is supported in your browser

### Transcription failing
- Verify `DEEPGRAM_API_KEY` is valid and active
- Check that audio quality is sufficient
- Review browser console for API errors

### Questions not speaking
- Check that SpeechSynthesis is supported
- Verify system volume is not muted
- Check browser's autoplay policies

## Next Steps / Future Enhancements

- Add feedback/scoring based on answer quality
- Persist results/history (localStorage or database)
- Add multiple interview difficulty levels
- Implement speaker/accent selection
- Add answer review/comparison features
- Deploy to Vercel for easy sharing

## Dependencies

Main dependencies:
- `next`: ^16.0.0
- `react`: ^19.0.0
- `react-dom`: ^19.0.0
- `tailwindcss`: Latest

No external UI libraries used (minimal & clean implementation).

## Build & Deployment

### Development
```bash
npm run dev     # Start development server on :3000
```

### Production Build
```bash
npm run build   # Build for production
npm start       # Run production server
```

### Linting
```bash
npm run lint    # Run ESLint
```

## Environment Setup

Required environment variable in `.env.local`:
```
DEEPGRAM_API_KEY=your_deepgram_api_key_here
```

Optional (already configured):
```
NEXT_PUBLIC_*   # Client-side variables (if needed later)
```

## Version Info

- Node.js: 18+ recommended
- npm: 9+
- Next.js: 16.2.4
- TypeScript: Latest
