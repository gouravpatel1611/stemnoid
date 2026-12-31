# STEMNOID version 2

Arduino projects website with an admin dashboard. React + Vite.

```
npm install      first time only
npm run dev      open http://localhost:4173 (admin: /admin)
npm run build    makes the dist folder for hosting
```

## Folders

```
src/
  app/                  routes, website layout, admin layout
  data/                 where data is kept: Firebase, or this browser until Firebase is set up
  features/
    home/               hero and live LED demo
    projects/           project cards, search, project page
    wiring/             diagram drawn from the wiring tables
    theme/              light and dark mode
    auth/               admin sign in
    dashboard/          admin: overview
    project-admin/      admin: project list, filters, bulk actions
    project-editor/     admin: add and edit a project
    categories/         admin: categories
    component-library/  admin: components and their pins
    backup/             admin: download and restore
  shared/               buttons, dialog, dropdown, helpers, styles
```

- Colours for both themes are in `src/shared/styles/tokens.css`; the admin has its own in `src/app/admin-theme.css`.

## Firebase

1. Paste the web app config into `src/data/firebase-config.js`.
2. Turn on Authentication > Email/Password and add one user: the admin.
3. Create a Firestore database (Standard edition, production mode).
4. Put the admin's User UID into `firestore.rules`, then publish those rules in Firestore > Rules.
5. Open `/admin`, sign in, and choose "Copy to Firebase" to move the projects from this browser.

Until step 1 is done, data stays in the browser and `/admin` opens without a password, on your own computer only.
