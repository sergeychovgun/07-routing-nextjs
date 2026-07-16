# NoteHub (Next.js)

A refactor of the NoteHub app onto Next.js (App Router) with SSR + CSR, multi-page routing, prefetching and hydration via TanStack Query.

## Stack

- Next.js (App Router) + TypeScript
- TanStack Query (server prefetch/hydration + client caching)
- Axios (HTTP requests)
- Formik + Yup (form state & validation)
- React Paginate (pagination controls)
- use-debounce (debounced search)
- CSS Modules + modern-normalize

## Routes

- `/` — static info page about the app
- `/notes/filter/[...slug]` — catch-all route (`all`, `Todo`, `Work`, `Personal`, `Meeting`, `Shopping`). SSR page prefetches the first page of (optionally tag-filtered) notes on the server, hydrates the cache, and renders `Notes.client.tsx` for search/pagination/create/delete. Lives under `app/notes/filter/layout.tsx`, which renders a parallel `@sidebar` slot (`SidebarNotes`, in `app/notes/filter/@sidebar/default.tsx`) alongside the notes content.
- `/notes/[id]` — full-page SSR note details (fallback for direct navigation / hard refresh). Prefetches the note by `id` from `params`, hydrates the cache, and renders `NoteDetails.client.tsx` (`useParams()` + `refetchOnMount: false`).
- `/notes/{id}` opened via soft navigation (e.g. clicking "View details" from the notes list) is intercepted by the `@modal` parallel route (`app/@modal/(.)notes/[id]/`) and rendered as a modal on top of the notes list, without navigating away from it. Closing the modal (backdrop click, Escape, or the Back button) calls `router.back()`, returning to the filtered notes route it was opened from. A hard refresh or direct link still lands on the full `/notes/[id]` page.
- Any unmatched route renders `app/not-found.tsx` (404 page).

Both `/notes/filter/[...slug]` and `/notes/[id]` are marked `export const dynamic = "force-dynamic"` so each request gets fresh data instead of a build-time snapshot.

`lib/api.ts`'s `fetchNotes` now also accepts an optional `tag` — omitted entirely when the "All notes" filter is selected, since the backend treats a missing `tag` param as "no filter" and does not understand the special value `all`.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Get a personal access token from the NoteHub API docs:
   https://notehub-public.goit.study/api/docs

3. Create a `.env.local` file in the project root (see `.env.example`):

   ```
   NEXT_PUBLIC_NOTEHUB_TOKEN=your_personal_token_here
   ```

4. Run the dev server:

   ```bash
   npm run dev
   ```

5. Build for production:

   ```bash
   npm run build
   ```

## Deployment (Vercel)

Add `NEXT_PUBLIC_NOTEHUB_TOKEN` as an environment variable in your Vercel project settings so the deployed app can reach the NoteHub backend.

## Project structure

- `types/note.ts` — shared `Note` / `NoteTag` types
- `lib/api.ts` — `fetchNotes` (page/search/tag), `fetchNoteById`, `createNote`, `deleteNote` (axios)
- `components/Header`, `components/Footer` — global layout pieces used in `app/layout.tsx`
- `components/TanStackProvider` — client component wrapping the app in `QueryClientProvider`
- `components/NoteList` — note grid, includes a "View details" link to `/notes/[id]` and a delete button
- `components/Modal` — portal-based modal, closes on Escape / backdrop click
- `components/NoteForm` — Formik + Yup note creation form
- `components/Pagination` — React Paginate wrapper
- `components/SearchBox` — debounced search input
- `components/Loader`, `components/ErrorMessage` — request status UI
- `app/loading.tsx` — shared loading fallback for all routes
- `app/not-found.tsx` — 404 page
- `app/notes/filter/layout.tsx` + `app/notes/filter/@sidebar/default.tsx` — tag filter sidebar (parallel route)
- `app/notes/filter/[...slug]/` — notes list page/client/error for a given tag (catch-all route)
- `app/notes/[id]/` — full-page note details (fallback route) + error boundary
- `app/@modal/default.tsx` + `app/@modal/(.)notes/[id]/` — note details rendered as a modal via an intercepted parallel route
