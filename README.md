# Family Support Forum Registration

A deployable React app for the bilingual Chinese / English Child Development & Family Support Forum registration form. The app is designed for Vercel and saves submissions into Google Sheets.

The main form component lives in [`family_support_forum_registration.jsx`](family_support_forum_registration.jsx).

## Features

- Vite + React single-page app.
- Vercel serverless endpoint at `/api/register`.
- Google Sheets append integration using a Google service account.
- Required-field validation for parent name, mobile, contact method, child age, child attendance, preferred language, privacy consent, and child safety consent.
- Multi-select checkboxes for child concerns and forum topics.
- A confirmation view after successful submission.
- QR images bundled from `img/`.

## Local Development

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npm run dev
```

For local testing of the Vercel serverless API, use `vercel dev` after adding the Google environment variables locally.

Build for production:

```bash
npm run build
```

## Google Sheets Setup

1. Create a Google Sheet and add a tab named `Registrations`.
2. Add this header row to row 1:

```text
Submitted At, Parent Name, Phone, Contact Method, Preferred Language, Child Age, Bring Child, Child Activity, Child Concerns, Forum Topics, Notes, Privacy Consent, Child Safety Consent, User Agent, Source URL, Promotion Code
```

3. Create a Google Cloud service account with access to the Google Sheets API.
4. Share the sheet with the service account email as an editor.
5. Add the following environment variables in Vercel:

```bash
GOOGLE_SERVICE_ACCOUNT_EMAIL="your-service-account@project.iam.gserviceaccount.com"
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEET_ID="the-id-from-your-google-sheet-url"
GOOGLE_SHEET_TAB="Registrations"
```

`GOOGLE_PRIVATE_KEY` should keep newline characters as `\n` when pasted into Vercel.
See [`.env.example`](.env.example) for the same variable names.

## Deployment

Deploy this repository to Vercel. Vercel will run:

```bash
npm run build
```

After deployment, submit a test registration and confirm a new row appears in the `Registrations` sheet.

## QR Images

The app imports the real QR code images from:

- `img/俱乐部二维码.JPG`
- `img/whats app QR code.jpg`

Keep those filenames or update the imports at the top of `family_support_forum_registration.jsx`.
