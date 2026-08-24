# Romit Bhattacharjee — Vercel Portfolio

This is a Next.js portfolio that keeps the supplied Canva design direction, green/teal palette, and portfolio content, while adding a password-protected editor.

## Features

- Same green/teal visual direction as the Canva source
- Responsive one-page portfolio
- Hero, About Me, Skills, Experience, Education, Projects, Area of Interest, Recommendation, My Story and Contact
- Project links for Live Demo / GitHub / Video / Model
- `/admin` editor for changing text, skills, education, experience, project descriptions, links and interests
- Vercel Blob storage for persistent content and large media/model uploads
- Client-side Blob uploads so large files do not pass through a Vercel Function
- No database required

## 1. Install

```bash
npm install
npm run dev
```

Open http://localhost:3000

## 2. Vercel setup

Create a Vercel project and attach a **Vercel Blob** store. Vercel will provide `BLOB_READ_WRITE_TOKEN` to the project when the store is connected.

Add:

```text
ADMIN_PASSWORD=your-strong-password
```

For local development also add:

```text
BLOB_READ_WRITE_TOKEN=your-blob-read-write-token
```

The public site falls back to the bundled `data/content.default.json` when Blob is not configured.

## 3. Deploy

Push this folder to GitHub and import it into Vercel, or run:

```bash
npm i -g vercel
vercel
vercel --prod
```

## 4. Edit the portfolio

Visit:

```text
https://YOUR-DOMAIN.vercel.app/admin
```

Login with `ADMIN_PASSWORD`.

You can change:
- Hero text
- About text
- Skills
- Education
- Work experience
- Project descriptions
- Live demo/GitHub links
- Video URLs
- Model URLs
- Contact information
- Recommendation URL/text

Click **SAVE ALL CHANGES**.

## 5. Upload videos and model files

In `/admin`, choose Video or Model and upload.

The uploaded URL can then be pasted into a project’s **Video URL** or **Model URL** field.

The starter allows uploads up to 500 MB.

### Important

The uploaded files are configured as **public Blob objects**, because portfolio visitors need to access public demo media/model links. Do not upload private credentials, proprietary weights, customer data, or confidential company models.

Vercel Blob has usage-based limits/pricing. On the Hobby plan, current included Blob usage is limited, so large or frequent video/model uploads can consume the included allowance.
