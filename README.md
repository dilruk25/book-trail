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

## Project Status

**Currently in development.**

The catalog browsing, book details, client-side borrowing/returning, simulated authentication, and role-based route protection workflows are implemented. Admin CRUD features will follow in the next milestone.

## Simulated Authentication & Security Limitations

BookTrail uses **simulated client-side authentication** (`src/services/authService.ts` and `src/stores/useAuthStore.ts`) for coursework demonstration:

- **Demo accounts**: Member (`alex@booktrail.org` / `Reader123!`) and Admin (`librarian@booktrail.org` / `Admin123!`), plus in-memory member registration.
- **Token storage decision**: The active `AuthSession` (`user` and simulated `bt-sim-*` token) is kept strictly in Zustand memory rather than `localStorage` or `sessionStorage`, and passwords are never persisted in browser storage.
- **Client-side / XSS limitations**: Because there is no backend server, credential validation, simulated tokens, and client-side role checks (`member` vs `admin`) run in the browser and can be inspected or bypassed in DevTools, and would be exposed to XSS if real secrets existed. Production systems must issue `HttpOnly`, `Secure`, `SameSite` session cookies and enforce authentication and authorization on the server.

## Academic Context

This project is developed for the **5COSC026W – Advanced Client-Side Development** module at the University of Westminster.

The implementation is intended to demonstrate the practical application of modern client-side development concepts using React and TypeScript.
