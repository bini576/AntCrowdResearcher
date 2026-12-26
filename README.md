# AntCrowd Researcher Mobile Companion (Expo / React Native)

Companion mobile client for the **AntCrowd** cybersecurity platform ([bini576/antcrowd101](https://github.com/bini576/antcrowd101) • Live Web App: [antcrowd.vercel.app](https://antcrowd.vercel.app)), built with **Expo Router**, **TypeScript**, and **Expo SecureStore**.

## Features

- **Unified Researcher Authentication**: Authenticates against `auth-service` (`CSRF` + `antcrowd_session`) and stores tokens securely in `expo-secure-store`.
- **Multi-Service Researcher Tracker**: Browse, join, and submit findings across **Bug Bounty**, **AI Red Team**, **Challenge / CTF**, and **Penetration Testing** programs.
- **Earnings & Leaderboard**: Track payout balances, pending rewards, and live leaderboard standings.
- **Cloud-Ready Configuration**: Connects directly to the live Vercel Edge Gateway (`https://antcrowd.vercel.app/api/*`) with 45s cold-start resilience for Render free-tier services, and supports `.env` overrides for local Docker testing.

## Quick Start

```bash
npm install
cp .env.example .env
npx expo start
```

Run TypeScript check:
```bash
npx tsc --noEmit
```

## Contributors & Development Team

Built equally as a collaborative team project and Capstone Graduation Project at **Bahir Dar University**, Faculty of Computing, Department of Cyber Security:

- **Biniyam Ademasu Afework** ([@bini576](https://github.com/bini576)) — Co-Creator & Full-Stack / Mobile Engineer
- **Zulkifl Seid** ([@zulkifl-seid](https://github.com/zulkifl-seid)) — Co-Creator & Full-Stack / Mobile Engineer
- **Abela Alemu** ([@Abela8767](https://github.com/Abela8767)) — Co-Creator & Full-Stack / Mobile Engineer
