# Choosing the screenshots

Screenshot only a few pages that represent the change, never the whole site. The question is whether they follow the design docs and look right, not what differs from before.

## Pick the pages

1. **Find the affected pages.** Search for the imports of each changed file, up to the route files in `app/routes.ts`. A content file or its images affects its own page and any page showing its card or summary. `app/app.css`, `app/root.tsx` and dependencies affect every page.
2. **Group them by route file.** Pages of one route share a layout, so one stands for the rest.
3. **Choose from each group,** in this order:
   - every page whose own content changed
   - the page that uses the changed part most
   - a second page only if it shows the part in a clearly different state, e.g. one image and a gallery
4. **Stop at 5 pages.** Above that, prefer pages from different groups, then those with the largest changes. Name the skipped ones in the report.

## Pick what to capture

Search for the `data-component` names (`PAGE_DESIGN.md` §8) of the changed parts, and list them in `SHOTS`:

```bash
SHOTS="home=Hero experience_htc=HackathonCard:3,ImageGallery experience_wrainbo" pnpm visual
```

- Separate pages with spaces. A page name is its path with `_` for `/`; home is `home`.
- **`page=Name,Name`:** only those components, with some space around them. Use it whenever the change stays inside named components. No name on the changed part: use its nearest named parent.
- **`Name:3`:** the third one on the page. Without a number only the first 2 are captured, so give it when the change is in a later one.
- **`page` alone:** the whole page. Only for a new page, or a change to `app/app.css`, `app/root.tsx` or the page layout.

Never run `pnpm visual` without `SHOTS`: it captures the whole site. An unknown page or component name fails the run: correct it and run again, don't report it.
