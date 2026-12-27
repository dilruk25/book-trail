# BookTrail

**A Library Book Lending Management Application**

BookTrail is a web application developed as part of the Advanced Client-Side Development coursework. The project focuses on building a simple and user-friendly interface for managing library book lending activities.

The application is being developed using React and TypeScript, with an emphasis on component-based development, reusable UI elements, client-side state management, and responsive design.

## Technology Stack

The initial project setup uses the following technologies:

- **[React](https://react.dev/learn)**: Building the user interface.
- **[TypeScript](https://www.typescriptlang.org/docs/)**: Adding static typing.
- **[Vite](https://vite.dev/guide/)**: Providing development and build tooling.
- **[ESLint](https://eslint.org/docs/latest/)**: Maintaining code quality.

Additional libraries and tools will be introduced as the project develops.

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- [Node.js](https://nodejs.org/)
- [npm](https://docs.npmjs.com/) (included with Node.js)
- [Git](https://git-scm.com/docs)

### Installation

Clone the repository:

```bash
git clone https://github.com/dilruk25/book-trail.git
```

Navigate to the project directory:

```bash
cd book-trail
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Vite will provide a local URL, usually `http://localhost:5173/`, where the application can be accessed through a browser.

## Implemented Features

- **Home & Navigation (`/`):** Hero search, genre quick links, featured books, borrowing overview, responsive navbar/mobile drawer, and light/dark theme toggle (`src/stores/useThemeStore.ts`).
- **Catalog (`/books`):** Search by title, author, or ISBN, filter by genre and availability, sort (`recommended`, `title-asc`, `rating-desc`, `newest`), and paginated grid (`6` per page).
- **Book Details (`/books/:id`):** Copy availability, 14-day borrowing/returning dialogs (`MAX_ACTIVE_LOANS = 3`), and related books.
- **Member Loans (`/loans`):** Protected member route displaying active loans, return actions, and borrowing history.
- **Simulated Auth (`/login`, `/register`):** Controlled forms with inline validation, in-memory `AuthSession` (`useAuthStore`), guest/protected/admin route guards (`ProtectedRoute`), and logout confirmation dialog.
- **Librarian Dashboard (`/admin/dashboard`):** Protected admin route for creating, editing (pre-populated forms), and deleting books in client-side session memory with active-loan safeguards.

## Catalog JSON Structure (`public/data/books.json`)

Book records are fetched from `public/data/books.json` (`30` initial entries, including `10` Sri Lankan English-language titles) via `fetchBooks()` in `src/services/bookService.ts`. Each entry uses:

- `id` (`string`): Catalog identifier (e.g. `"BK-001"`).
- `title`, `author`, `genre`, `description` (`string`): Core book details.
- `publishedYear` (`number`): Publication year.
- `totalCopies`, `availableCopies` (`number`): Inventory counts.
- `rating` (`number`): Average rating (`0`–`5`).
- `isbn`, `coverImage` (`string`, optional): Optional ISBN and cover image path/URL.

## Image Sources & Acknowledgements

- **Book cover images:** Selected records in `public/data/books.json` load cover artwork by ISBN from the [Open Library Covers API](https://openlibrary.org/dev/docs/api/covers) (`https://covers.openlibrary.org/b/isbn/{ISBN}-L.jpg?default=false`). Missing or unavailable covers fall back automatically to BookTrail's typographic cover component.
- **Bibliographic metadata:** Sri Lankan catalog entries (`BK-021`–`BK-030`) were cross-checked against Open Library, the National Library of Sri Lanka (`natlib.lk`), and local publisher/bookseller listings with original short descriptions.
- **Original UI assets:** Icons and hero artwork in `src/assets/` are project SVG assets created for this application.

## Testing

Tests use **Vitest** (`vitest.config.ts` with `jsdom` environment, `src/test/setup.ts`, and React Testing Library):

- `npm test` — run all unit and integration suites.
- `npm run test:unit` — unit tests (`services/`, `stores/`, `hooks/`, `components/ui/`, `components/layout/`).
- `npm run test:integration` — page and routing integration tests (`src/App.test.tsx`, `src/pages/**/*.test.tsx`).

## Deployment

- **Live URL:** `<!-- TODO: Add deployed GitHub Pages URL (e.g. https://dilruk25.github.io/book-trail/) -->`
- **Routing:** `vite.config.ts` sets `base: '/book-trail/'` and `src/main.tsx` configures `<BrowserRouter basename={import.meta.env.BASE_URL}>` with a `public/404.html` redirect fallback for direct sub-route refreshes.

## Screenshots

<!-- TODO: Add screenshots of key pages (Home, Catalog, Book Details, My Loans, Dashboard, mobile & desktop). -->

## Reflection

<!-- TODO: Write your own 250-400 word reflection covering what you built, challenges, learning, future improvements, and token-storage security tradeoffs. -->

## AI Tools Declaration

<!-- TODO: Declare any AI tools used, what they were used for, and roughly how much code they influenced. -->

## Simulated Authentication & Security Limitations

BookTrail uses **simulated client-side authentication** (`src/services/authService.ts` and `src/stores/useAuthStore.ts`) for coursework demonstration:

- **Demo accounts**: Member (`dilruk@gmail.com` / `Reader123!`) and Admin (`kamal24@gmail.com` / `Admin123!`), plus in-memory member registration.
- **Token storage decision**: The active `AuthSession` (`user` and simulated `bt-sim-*` token) is kept strictly in Zustand memory rather than `localStorage` or `sessionStorage`, and passwords are never persisted in browser storage.
- **Client-side / XSS limitations**: Because there is no backend server, credential validation, simulated tokens, and client-side role checks (`member` vs `admin`) run in the browser and can be inspected or bypassed in DevTools, and would be exposed to XSS if real secrets existed. Production systems must issue `HttpOnly`, `Secure`, `SameSite` session cookies and enforce authentication and authorization on the server.

## Academic Context

This project is developed for the **5COSC026W – Advanced Client-Side Development** module at the University of Westminster.

The implementation is intended to demonstrate the practical application of modern client-side development concepts using React and TypeScript.
