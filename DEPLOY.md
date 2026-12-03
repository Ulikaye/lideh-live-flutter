# Putting LIDEH live (repository Ulikaye/lideh-live-flutter, branch main)

## 1. Firebase configuration
`.env.production` is already filled with the lideh-live web configuration (public identifiers, not secrets). Nothing to do.

## 2. Firebase console, one time
1. Firestore Database > Rules: replace everything with the contents of `firestore.rules` and press Publish.
   It keeps the existing rules unchanged and adds the street food collections (all start with `food_`).
2. Authentication > Sign-in method: turn on Phone and Anonymous.
3. Authentication > Settings > Authorized domains: confirm your custom domain and the `*.web.app` domain are listed.
4. Authentication > Settings > SMS region policy: make sure Tanzania is allowed.
5. Make yourself admin: log in once on the live site with your phone number. Then Authentication > Users, copy your User UID.
   Firestore Database > open the `admins` collection (same one the other LideH site uses) > Add document, Document ID = your UID, one field `role` = `admin`.
   Log out and log in again.

## 3. Push to GitHub (replaces the old site on the custom domain)
In PowerShell, in the folder where the repository is cloned:

    git pull
    git rm -r -q .
    # now copy ALL files from this project into the folder (including the hidden .github folder), then:
    git add -A
    git commit -m "Replace site with LIDEH street food app"
    git push origin main

The old code stays in the git history, so it can be restored. Watch the Actions tab on GitHub: about two minutes later the new site is live.
The workflow uses your existing secret FIREBASE_SERVICE_ACCOUNT_LIDEH_LIVE, so nothing new to set up.

## 4. Check
Open the site, log in as a seller with a real phone number (an SMS arrives), register a place, then open the site in a private window to see it as a customer.
