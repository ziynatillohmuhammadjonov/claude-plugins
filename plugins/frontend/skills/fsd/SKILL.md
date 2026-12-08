---
name: fsd
description: "Generate Feature-Sliced Design (FSD) slices with proper structure. Use this skill when the user asks to create a page, widget, feature, entity, or shared module following FSD architecture, or types /fsd."
---

# Feature-Sliced Design Generator

Generate slices following the [Feature-Sliced Design](https://feature-sliced.design/) architecture.

## Usage

```
/fsd <layer> <name> [--segments segment1,segment2]
```

**Arguments:**
- `layer` — one of: `page`, `widget`, `feature`, `entity`, `shared`
- `name` — slice name in kebab-case (e.g. `user-profile`, `auth-form`)
- `--segments` — optional, comma-separated list of segments to include. Default depends on layer.

## FSD Architecture Reference

```
src/
├── app/                    # App initialization: providers, router, global styles
│   ├── providers/
│   ├── router/
│   └── styles/
│
├── pages/                  # Full pages composed from widgets and features
│   └── home/
│       ├── ui/
│       ├── model/          # Page-level state if needed
│       └── index.ts
│
├── widgets/                # Large self-contained UI blocks
│   └── header/
│       ├── ui/
│       ├── model/
│       └── index.ts
│
├── features/               # User actions and interactions
│   └── auth-form/
│       ├── ui/
│       ├── model/
│       ├── api/
│       └── index.ts
│
├── entities/               # Business domain objects
│   └── user/
│       ├── ui/
│       ├── model/
│       ├── api/
│       ├── lib/
│       └── index.ts
│
└── shared/                 # Reusable code with no business logic
    ├── ui/                 # UI kit components
    ├── api/                # API client, interceptors
    ├── lib/                # Utility functions
    ├── config/             # Environment, constants
    └── types/              # Global TypeScript types
```

## FSD Rules

These rules are strict — never violate them:

1. **Import direction**: upper layers import from lower layers, never the reverse
   ```
   app → pages → widgets → features → entities → shared
   ```
   A `feature` can import from `entities` and `shared`, but NEVER from `widgets` or `pages`.

2. **No cross-imports within a layer**: slices in the same layer must not import from each other. `features/auth-form` cannot import from `features/search-bar`. If they need shared logic, move it to `entities` or `shared`.

3. **Public API via index.ts**: every slice exposes only what it exports from its `index.ts`. Never import directly from a slice's internal files like `features/auth-form/ui/AuthForm.tsx` — only from `features/auth-form`.

4. **Segments have fixed purposes**:
   - `ui/` — React components, styles
   - `model/` — state management (store, selectors, types)
   - `api/` — API calls, data fetching
   - `lib/` — utility functions specific to this slice
   - `config/` — constants, enums, configuration

## Default Segments by Layer

| Layer      | Default segments          |
|------------|---------------------------|
| `page`     | `ui`                      |
| `widget`   | `ui`, `model`             |
| `feature`  | `ui`, `model`, `api`      |
| `entity`   | `ui`, `model`, `api`, `lib` |
| `shared`   | depends on module purpose |

## Workflow

### 1. Determine the project setup

Detect the framework and tooling:

```bash
# Check for framework
if [ -f "next.config.js" ] || [ -f "next.config.ts" ] || [ -f "next.config.mjs" ]; then
  echo "Next.js"
elif [ -f "vite.config.ts" ] || [ -f "vite.config.js" ]; then
  echo "Vite"
elif [ -f "angular.json" ]; then
  echo "Angular"
fi

# Check for state management
grep -l "zustand\|@reduxjs/toolkit\|mobx\|pinia\|@tanstack/react-query" package.json 2>/dev/null

# Check src directory structure
ls src/ 2>/dev/null
```

Adapt the generated code to the detected stack:
- **Next.js App Router**: pages go in `app/` route segments, but FSD layers stay in `src/`
- **Zustand**: model/ uses `create()` stores
- **Redux Toolkit**: model/ uses `createSlice()`
- **TanStack Query**: api/ uses `useQuery`/`useMutation` hooks
- **Plain fetch**: api/ uses typed fetch wrappers from `shared/api`

### 2. Validate the request

- Confirm the layer is valid: `page`, `widget`, `feature`, `entity`, `shared`
- Convert the name to kebab-case for the folder, PascalCase for components
- Check if `src/<layer>/<name>/` already exists — if it does, warn the user

### 3. Generate the slice

Create the directory and files. Every slice gets an `index.ts` public API file.

#### Example: `/fsd feature auth-form`

```
src/features/auth-form/
├── ui/
│   ├── AuthForm.tsx
│   └── AuthForm.module.css   (or .scss, .styled.ts — match project style)
├── model/
│   ├── types.ts
│   └── store.ts              (or slice.ts for Redux)
├── api/
│   └── authApi.ts
└── index.ts
```

**index.ts** (public API):
```typescript
export { AuthForm } from './ui/AuthForm';
export type { AuthFormValues } from './model/types';
```

Only export what other slices need. Keep internals private.

#### Example: `/fsd entity user`

```
src/entities/user/
├── ui/
│   └── UserCard.tsx
├── model/
│   ├── types.ts
│   └── store.ts
├── api/
│   └── userApi.ts
├── lib/
│   └── formatUserName.ts
└── index.ts
```

#### Example: `/fsd page home`

```
src/pages/home/
├── ui/
│   └── HomePage.tsx
└── index.ts
```

Pages are thin — they compose widgets and features. Put minimal logic here.

#### Example: `/fsd widget header`

```
src/widgets/header/
├── ui/
│   ├── Header.tsx
│   └── Header.module.css
├── model/
│   └── types.ts
└── index.ts
```

### 4. Component template

Generate components with this structure:

```typescript
// src/features/auth-form/ui/AuthForm.tsx
import styles from './AuthForm.module.css';

interface AuthFormProps {
  onSubmit: (values: AuthFormValues) => void;
}

export const AuthForm = ({ onSubmit }: AuthFormProps) => {
  return (
    <form className={styles.root}>
      {/* TODO: implement */}
    </form>
  );
};
```

Rules for generated code:
- Named exports only, no default exports
- Props interface named `<Component>Props`
- CSS modules by default (match existing project convention if different)
- No barrel re-exports inside segments — only in the slice's `index.ts`

### 5. Verify imports

After generating, check that no FSD import rules are violated:
- The new slice only imports from lower layers or `shared`
- No circular dependencies introduced

### 6. Confirm

Show the user:
- The full tree of created files
- The public API (what `index.ts` exports)
- A reminder of what this slice should contain vs. what belongs in other layers
