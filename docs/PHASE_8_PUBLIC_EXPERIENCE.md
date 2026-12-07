# Phase 8 — Public Website & Beta Experience

## Implemented Features
- **Public Landing Page (`frontend/src/pages/LandingPage.jsx`)**: Hero, Features, How It Works, FAQ, and Medical Disclaimer footer.
- **SEO Metadata (`frontend/index.html`)**: Added meta description and Open Graph tags.
- **Onboarding (`frontend/src/pages/DashboardPage.jsx`)**: Dismissible 3-step onboarding card persisted in `localStorage`.
- **Beta Feedback (`POST /api/v1/feedback`)**: Authenticated, rate-limited (10 req/hour) feedback submission with `Feedback` Mongoose model and UI in `SettingsPage.jsx`.
