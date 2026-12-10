<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the portal home as a single scrolling route and experiments as dedicated dynamic lab routes, because sections belong to one learning portal while labs need shareable URLs.
- Load the React Three Fiber scene lazily on the client and read scene colours from CSS tokens, because WebGL must not run during SSR and visual theming must remain centralized.
- Execute Python in a terminable browser worker using Pyodide, because student code must not freeze the page or require a server.
- Prepare each lab run in an isolated browser filesystem with supplied assets and capture plots through Matplotlib's Agg backend, because edited file operations and charts must work without server execution.
- Keep syllabus topic content in a shared data module and serve PDF notes through asset pointers, because the page reader and downloadable resources need consistent module mappings.
- Keep document-based experiment variants in browser-safe catalog modules with self-contained prerequisites, because selecting a part or rerunning edited code must not depend on a previous run's filesystem.
- Derive study question identities and viva answers from the shared syllabus with topic-specific question prompts, because practice coverage and module notes must stay aligned.
- Render original uploaded module PDFs using dynamically imported PDF.js and lazy page canvases, because complete documents must remain available without SSR browser APIs or loading every page at once.
- Store shared experiment overrides and deletion markers in Cloud with admin-role RLS and authenticated server functions, because editing must persist for everyone without allowing public writes or replacing original supplied catalogs.
- Select the portal subject through the validated home-page search parameter and supply subject-specific catalogs to shared readers and practice views, because subject links must survive refresh without mixing course material.
- Keep Cloud Computing lab IDs in the CC namespace and label browser exercises as local practice with original platform procedures, because a browser worker cannot provision VMs or real cloud accounts.
- Store each learner’s private experiments in owner-scoped Cloud rows and expose CRUD only through authenticated server functions, because saved compiler work must remain private across devices.
- Keep portal opportunity resources in browser-safe catalog data and render them on the home route, because hackathons, skills, certifications and careers share subject navigation without being syllabus modules.
