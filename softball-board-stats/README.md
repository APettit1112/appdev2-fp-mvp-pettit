# Softball Board Stats

## Project overview

Softball Board Stats is a React application for viewing a softball team's
roster, player profiles, team statistics, weather, and sample conversations.
It was created as a college project MVP to practice building a responsive
single-page application.

## Problem statement

Teams need a simple place to review player information and season statistics.
This MVP brings roster, stats, weather, and sample team messages together in
one responsive application.

## Main features

- Dashboard showing the number of players and summary statistics.
- Searchable roster where you can add or remove players.
- Player profiles with jersey number, position, and editable season statistics.
- Two sample conversations with a local message input.
- Current weather from Open-Meteo, displayed with loading and error states.
- Responsive layouts for different screen sizes.

Team and conversation information is held in React state. Roster and statistic
changes, along with new messages, are not saved after refreshing the application.
The weather card currently uses New York City as a sample location. The field
location section is a placeholder.

## Technologies

- **React 19** and **React DOM** - user interface.
- **Vite** - development server and production build.
- **React Router** - client-side navigation.
- **Context API** - shared team and demo-auth state.
- **PropTypes** - runtime component prop validation.
- **Axios** - weather requests to **Open-Meteo**.
- **Vitest**, **jsdom**, and **React Testing Library** - component and interaction tests.
- **oxlint** - linting.

Dependencies are listed in `package.json`; install them with `npm install`.

## Project structure

```text
src/
  components/   Reusable navigation, player, statistic, weather, and field components
  context/      Shared team data and the useTeam hook
  pages/        Dashboard, roster, player profile, messages, and conversation pages
  utilities/    Open-Meteo API helper
  test/         Component and interaction tests
  App.jsx       Context provider and application routes
  App.css       Component and responsive styles
  index.css     Global styles
  main.jsx      React entry point
```

## Component prop validation

Reusable components declare their expected props with PropTypes. `PlayerCard`
validates the player's ID, name, and position; `StatCard` validates its label
and displayed value; and `TeamProvider` requires renderable children. React
reports invalid props in development builds.

## Authentication demo

`AuthProvider` provides registration, login, logout, role checks, and persisted
session state. Register at `/register`, then log in at `/login`. The dashboard
is protected and redirects unauthenticated users to login. Successful sessions
persist across refreshes, expire after one hour, and are cleared on logout or
expiry. Navigation shows the current username and a logout button while signed
in.

Registration validates usernames and password confirmation. Demo passwords are
stored as salted PBKDF2 hashes rather than plaintext. The frontend creates a
`mock_jwt_token_...` value and stores the token/session in local storage as
required for this assignment. This is not a real or verifiable JWT: any script
running on this origin can read or alter local storage, and the app cannot
enforce authorization on a server. Do not use this demo to protect real accounts
or sensitive data.

Authentication is frontend-only. There is no authentication API or external
auth integration; Open-Meteo is the app's only external API.

## Frontend security notes

User-provided values are rendered through normal React text nodes, which escape
HTML instead of interpreting it. Usernames are also restricted to letters,
numbers, underscores, and hyphens. The Vercel deployment config sets a
Content-Security-Policy and standard browser security headers as defense in
depth.

The app has no authentication API or cookie-based session, so CSRF tokens do
not apply: its forms prevent native submission and do not send authenticated
state to a server. If server endpoints or cookie authentication are introduced,
CSRF defenses must be implemented and verified on the server. Similarly, local
storage is required by this demo but is not secure against XSS; real apps should
prefer server-managed, HttpOnly, Secure, SameSite cookies and server-side
authorization.

## Installation

Install [Node.js](https://nodejs.org/) and npm. In a terminal, change to the
`softball-board-stats` project folder and install dependencies:

```sh
npm install
```

## Run locally

Start the Vite development server:

```sh
npm run dev
```

Open the local URL printed in the terminal, usually `http://localhost:5173`.

## Routes

| URL | Page |
| --- | --- |
| `/` | Redirects to the dashboard |
| `/login` | Demo login |
| `/register` | Demo account registration |
| `/dashboard` | Protected team dashboard and weather |
| `/roster` | Searchable roster |
| `/players/:playerId` | Player details, such as `/players/1` |
| `/messages` | Sample conversation list |
| `/messages/:conversationId` | Conversation, such as `/messages/1` |
| Any unmatched URL | Not found page |

## Weather API

The API helper is in `src/utilities/weatherApi.js`. It requests current
temperature, apparent temperature, humidity, wind speed, and weather code from
the Open-Meteo Forecast API:

```text
https://api.open-meteo.com/v1/forecast
```

The sample coordinates are configured in `src/components/WeatherCard.jsx`.
No API key or environment variable is needed.

## Run tests

Run all unit tests once:

```sh
npm test
```

Run tests in watch mode while developing:

```sh
npm run test:watch
```

The suite covers auth registration/login, validation, session persistence,
logout, expiry, and route protection; roster and player-stat interactions;
weather success/error responses; and safe text rendering of submitted messages.
It is a focused functional suite, not a formal coverage-percentage report.

## Deployed application

[Open Softball Board Stats on Vercel](https://appdev2-p2-mvpdeployed-f9p1.vercel.app)

Screenshots and a demo video are not included yet; use the deployed app link to
view the main functionality.

## Vercel deployment and environment variables

The Vercel project root should be `softball-board-stats`. [vercel.json](./vercel.json)
sets the clean install command (`npm ci`), production build (`npm run build`),
and static output directory (`dist`). Vercel serves the app's client-side routes
through the configured rewrite and applies the configured security headers.

No environment variables or API keys are currently required: the Open-Meteo
weather endpoint is public, and the authentication flow is a frontend-only
assignment demo. If a future server-side integration needs secrets, add them in
Vercel Project Settings > Environment Variables for the appropriate deployment
environments. Keep local values in an ignored `.env.local` file and never commit
them. Values prefixed with `VITE_` are embedded in browser-delivered code and
must be treated as public; never put API secrets, signing keys, or passwords in
them. Private secrets require server-side functions/runtime code.

## Known issues and future improvements

- Roster, statistic, and message changes reset on refresh.
- Demo authentication and its localStorage token are not suitable for real accounts.
- Weather uses sample New York coordinates, and the field location is a placeholder.
- Future work: persistent team data, real server-backed authentication, and updated
  screenshots or a short demo video.
