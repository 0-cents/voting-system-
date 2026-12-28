import { auth, db } from "./firebase-config.js";
import { GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, getDocs, getDoc, doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const form = document.querySelector("#voteForm");
const status = document.querySelector("#status");
const button = form.querySelector("button");

// Build one radio button per candidate saved by the admin
async function loadCandidates() {
  button.disabled = true;
  try {
    const snapshot = await getDocs(collection(db, "candidates"));
    for (const item of snapshot.docs) {
      const label = document.createElement("label");
      const radio = Object.assign(document.createElement("input"), {
        type: "radio", name: "candidate", value: item.id, required: true
      });
      label.className = "option";
      label.append(radio, item.id);
      document.querySelector("#candidates").append(label);
    }
    button.disabled = snapshot.empty;
    if (snapshot.empty) status.textContent = "Voting is not open yet.";
  } catch (error) {
    console.error(error);
    status.textContent = "Could not load candidates. Refresh the page.";
  }
}
loadCandidates();

const login = document.querySelector("#login");

login.addEventListener("click", async () => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" }); // always ask which Gmail
  try {
    await signInWithPopup(auth, provider);
    login.style.display = "none";
    form.hidden = false;
  } catch (error) {
    console.error(error);
    status.textContent = "Sign-in failed. Open this page in Chrome and try again.";
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = document.querySelector("#name").value.trim();
  const reason = document.querySelector("#reason").value.trim();
  const candidate = new FormData(form).get("candidate");
  if (!name || !reason) {
    status.textContent = "Enter your name and a reason.";
    return;
  }

  button.disabled = true;
  status.textContent = "Sending your vote...";
  try {
    const user = auth.currentUser;
    // One record per Google account
    await setDoc(doc(db, "votes", user.uid), {
      name, candidate, reason, createdAt: serverTimestamp()
    });
    form.hidden = true;
    status.textContent = "Your vote has been recorded. Thank you.";
  } catch (error) {
    console.error(error);
    button.disabled = false;
    status.textContent = error.code === "permission-denied"
      ? "Vote not accepted. You have already voted."
      : "Could not send your vote. Check your internet and try again.";
  }
});

// Show the title set by the admin
getDoc(doc(db, "settings", "election")).then((snap) => {
  if (snap.exists()) document.querySelector("#title").textContent = snap.data().title;
});