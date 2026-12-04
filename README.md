# Calculator

An accessible, precision-aware calculator built with React 19, Vite, and Tailwind CSS v4.

## Features

- **Safe expression evaluation:** Recursive-descent parser with scaled `BigInt` decimal arithmetic (no `eval` or `new Function`), eliminating IEEE-754 artifacts like `0.1 + 0.2 !== 0.3` and octal literal pitfalls.
- **Calculation history page:** Persists evaluated calculations in `localStorage` with one-click reload back into the calculator, per-item deletion, and clear all.
- **Full keypad & keyboard support:** Supports digits, decimals, `+`, `-`, `*`, `/`, `%`, `+/-` sign toggle, parentheses `( )`, `Enter`/`=` to evaluate, `Backspace` to delete, and `Escape`/`Delete` to clear.
- **Accessible UI:** Responsive 4×5 grid layout, WCAG-compliant contrast, `:focus-visible` indicators, ARIA labels, and live `<output>` announcements.
- **Resilient error handling:** Clear division-by-zero and syntax error messages plus a React `ErrorBoundary`.

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run test` — Run unit and component tests with Vitest
- `npm run lint` — Run ESLint across the repository
- `npm run build` — Create a production build in `dist/`
