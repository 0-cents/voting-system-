import { auth, db } from "./firebase-config.js";
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, onSnapshot, doc, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const $ = (selector) => document.querySelector(selector);
let stops = [];
let candidates = [];
let votes = null;

function addRow(body, cells) {
  const row = body.insertRow();
  for (const value of cells) row.insertCell().textContent = value; // textContent blocks injected HTML
}

function renderCandidates() {
  $("#candidateList").replaceChildren();
  for (const name of candidates) {
    const item = document.createElement("li");
    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.addEventListener("click", () =>
      deleteDoc(doc(db, "candidates", name))
        .catch(() => ($("#status").textContent = "Could not remove the candidate.")));
    item.append(name + " ", remove);
    $("#candidateList").append(item);
  }
}

$("#candidateForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = $("#candidateName").value.trim();
  const taken = candidates.some((c) => c.toLowerCase() === name.toLowerCase());
  if (!name || name.includes("/") || taken) {
    $("#status").textContent = "Enter a new name without the / symbol.";
    return;
  }
  try {
    await setDoc(doc(db, "candidates", name), {});
    event.target.reset();
  } catch (error) {
    $("#status").textContent = "Could not add the candidate. Check your rules and admin Gmail.";
  }
});

function show() {
  if (!votes) return;
  const totals = candidates
    .map((name) => ({ name, count: votes.filter((v) => v.candidate === name).length }))
    .sort((a, b) => b.count - a.count);
  $("#ranking").replaceChildren();
  $("#votes").replaceChildren();
  for (const t of totals) {
    const position = totals.findIndex((x) => x.count === t.count) + 1; // ties share a position
    addRow($("#ranking"), [position, t.name, t.count]);
  }
  for (const v of votes) addRow($("#votes"), [v.name, v.candidate, v.reason]);
  $("#status").textContent = `Total votes: ${votes.length}`;
  $("#results").hidden = false;
}

$("#login").addEventListener("click", async () => {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (error) {
    $("#status").textContent = `Sign-in failed: ${error.code}`;
  }
});
$("#logout").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, (user) => {
  stops.forEach((stop) => stop());
  stops = [];
  votes = null;
  const signedIn = Boolean(user && !user.isAnonymous);
  $("#login").hidden = signedIn;
  $("#logout").hidden = !signedIn;
  $("#results").hidden = true;
  $("#status").textContent = "";
  if (!signedIn) return;

  // Both lists update live
  const denied = () => ($("#status").textContent = "This account is not allowed to see the votes.");
  stops = [
    onSnapshot(collection(db, "candidates"), (snapshot) => {
      candidates = snapshot.docs.map((d) => d.id);
      renderCandidates();
      show();
    }, denied),
    onSnapshot(collection(db, "votes"), (snapshot) => {
      votes = snapshot.docs.map((d) => d.data());
      show();
    }, denied)
  ];
});

// Election title shown on the voting page
$("#titleForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await setDoc(doc(db, "settings", "election"), { title: $("#titleInput").value.trim() });
    $("#status").textContent = "Title saved.";
  } catch (error) {
    $("#status").textContent = "Could not save the title. Check your rules.";
  }
});

// Reset: deletes every vote, keeps candidates and title
import { getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

$("#reset").addEventListener("click", async () => {
  if (prompt("This permanently deletes ALL votes. Type RESET to continue.") !== "RESET") return;
  try {
    const snapshot = await getDocs(collection(db, "votes"));
    await Promise.all(snapshot.docs.map((d) => deleteDoc(d.ref)));
  } catch (error) {
    $("#status").textContent = "Could not reset. Check your rules.";
  }
});
