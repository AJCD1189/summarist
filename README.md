# Summarist

Summarist is a book-summary app built with Next.js, React, and TypeScript for the Frontend Simplified virtual internship. It uses Firebase for account authentication and saved books, the assignment catalog API for book content, and Stripe Checkout for test subscriptions.

## Run the project

Use Node.js 22.12 or later. From the project folder:

```bash
npm ci
npm run dev
```

Open the local URL shown by Next.js. The **For You** page can be browsed at `/for-you`. Use **View sample books** for a catalog preview without the assignment API.

## Firebase setup

1. Register a web app in a Firebase project. Duplicate `.env.example` as `.env.local` and fill in the `NEXT_PUBLIC_FIREBASE_*` values from the Firebase web app settings.
2. Enable **Email/Password** and **Anonymous** in Authentication.
3. Create the default Standard Cloud Firestore database. In **Firestore Database → Rules**, publish the rules in `firestore.rules`. The rules allow authenticated users to access their own saved and finished books.
4. Restart Next.js after editing `.env.local`.

## Stripe sandbox setup

1. Create two recurring USD prices in Stripe test mode. Set **Premium** to **$9.99 per month** and **Premium Plus** to **$99.99 per year**.
2. Add the two Price IDs and a Stripe test secret key to the server-side variables in `.env.local`. Set `FIREBASE_PROJECT_ID` to the same project used by the Firebase web SDK. Set `SUMMARIST_ORIGIN` to the exact local or deployed origin.
3. Supply Firebase Admin credentials with the `GOOGLE_APPLICATION_CREDENTIALS` environment variable pointing to a service-account JSON file outside the project. On a hosting service, use its private environment-variable settings for `FIREBASE_SERVICE_ACCOUNT_JSON` instead. Keep those credentials and the Stripe secret out of the repository.
4. Restart Next.js. While signed in with an email account, open **Settings → Upgrade** and select a test plan. The annual plan includes a seven-day trial for eligible accounts. Complete checkout with [Stripe test payment details](https://docs.stripe.com/testing). Use separate test users to exercise both plans.

## Submission walkthrough

- Sign in with an email account or continue as a guest.
- Browse the selected, recommended, and suggested books. Search for `cant hurt me` to check punctuation-tolerant search.
- Open **Can’t Hurt Me**. Try **Read**, **Listen**, the text-size controls, and audio skipping.
- Save a book and mark it as finished. Verify both entries in **My Library** after signing back in.
- Open **Mastery** from a Basic account to see the upgrade path. Complete an annual test checkout and verify **Premium Plus** and **Free trial active** in **Settings**.
- Run `npm run build` before submitting. For a hosted demo, configure the matching production origin and environment variables in the host, then repeat the same checks on that URL.

Stripe transactions are sandbox-only. The assignment provides a public content API, so the Premium rule controls what the app displays. Google sign-in and password reset are optional brief items.
