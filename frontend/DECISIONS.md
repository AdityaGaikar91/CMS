# Architectural Decisions

## Frontend Structural Diffing (Prompt 3)
We decided to implement the Rich-Text Diff Engine directly on the frontend instead of the backend.

### Rationale
1. **Stateless Backend**: The backend's primary responsibility is persisting snapshots reliably and orchestrating search vectors. Offloading diff computations prevents blocking the Node.js event loop with heavy algorithms.
2. **Reduced Network Load**: The frontend must fetch version payloads to render them anyway. Making a separate backend request just to compute a diff requires the backend to fetch both versions from the DB, compute the diff, and send it back over the wire. Computing it locally eliminates this extra roundtrip.
3. **Cohesive Rendering Logic**: The structural diff needs to be intimately aware of the exact DOM nodes and HTML tags that Tiptap/ProseMirror will eventually render. Keeping `diffTiptapJson.ts` adjacent to `DiffView.tsx` ensures that tree construction and visual rendering stay tightly coupled and easy to debug.
4. **Acceptable Performance**: For typical blog posts featuring a few thousand nodes, modern browser JS engines running an O(N*M) dynamic programming LCS algorithm can execute in low milliseconds, which is virtually unnoticeable to the end-user.
