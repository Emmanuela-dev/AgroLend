# AgroLend

A compact mobile-first app for agricultural loan applications, AI-driven scoring, and portfolio insights. Built with React Native and Expo to help lenders and farmers manage financing efficiently.

## Quick Start

Prerequisites: Node.js (16+), npm or yarn, Expo CLI.

Installation:

```bash
git clone <repo-url>
cd AgroLend
npm install
npx expo start
```

Open the app with Expo Go or use simulators (`i` or `a`).

## Highlights

- Multi-step loan application with document uploads
- Real-time AI scoring (see `services/AILoanScoringService.ts`)
- Role-based views for Farmers and Loan Officers
- Notifications, analytics, and secure local storage

## Tech

- React Native + Expo
- Expo Router, Context API, AsyncStorage
- Expo Notifications and Document Picker

## Configuration

Add `.env` with `API_BASE_URL` and keys as needed. Customize scoring in `services/AILoanScoringService.ts` and theme in `constants/theme.ts`.

## Contributing

Fork → branch → PR. Please include tests for major changes.

## License

MIT

---

If you'd like a longer README or a README focused on developers or designers, tell me which format you prefer.