# Voting app

## 1. Edit
- `index.html`: change the "My Election" title.
- `firestore.rules`: put your admin Gmail in BOTH places.
- Add candidates on the admin page, after publishing the rules.

## 2. Publish the rules
Firebase > Firestore > Rules: paste `firestore.rules`, then click Publish.

## 3. Allow your website
Firebase > Authentication > Settings > Authorized domains: add `localhost` and `yourusername.github.io`.

## 4. Test
In VS Code, open this folder, install Live Server and click "Go Live".
Use http://localhost:5500 (not 127.0.0.1). Admin page: http://localhost:5500/admin.html

## 5. Put it online
Upload the files to a public GitHub repository (leave out `firestore.rules`).
Settings > Pages > Deploy from a branch > main.
Voters: https://yourusername.github.io/voting-app/
You: https://yourusername.github.io/voting-app/admin.html

## Before sharing
Delete test votes in Firebase > Firestore > votes.
