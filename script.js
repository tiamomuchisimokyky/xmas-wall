import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GithubAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCkjYJeNk8oZfH8tu6-LiXZYPQLz9CkkJA",
  authDomain: "xmas-walls-9cdba.firebaseapp.com",
  projectId: "xmas-walls-9cdba",
  appId: "1:749445501606:web:c8513bc117e556a065da67"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const messages = collection(db, "messages");

const list = document.getElementById("list");
const status = document.getElementById("status");
const textInput = document.getElementById("t");
const sendButton = document.getElementById("b");
const authButton = document.getElementById("auth");

// sign in / out
authButton.onclick = async function () {
  try {
    if (auth.currentUser) {
      await signOut(auth);
    } else {
      status.textContent = "opening GitHub…";
      await signInWithPopup(auth, new GithubAuthProvider());
      status.textContent = "";
    }
  } catch (error) {
    console.error("Auth failed:", error);
    status.textContent = "sign in error: " + (error.code || error.message);
  }
};

onAuthStateChanged(auth, function (user) {
  sendButton.disabled = !user;
  authButton.textContent = user ? "sign out" : "sign in with GitHub to send";
});

// load wishes (everyone can read)
const timeout = setTimeout(function () {
  status.textContent = "oops, could not load wishes (>_<) try refreshing!";
}, 10000);

onSnapshot(
  query(messages, orderBy("ts", "desc"), limit(200)),
  function (snapshot) {
    clearTimeout(timeout);
    status.textContent = snapshot.empty ? "no wishes yet. be the first ! ‧˚꒰🐾୭ ˚. ᵎᵎ" : "";
    list.textContent = "";
    snapshot.docs.forEach(function (doc) {
      var data = doc.data() || {};
      var messageText = String(data.text || "").trim();
      if (!messageText) return;
      var message = document.createElement("div");
      message.className = "msg";
      message.textContent = messageText;
      var date = document.createElement("small");
      if (data.ts && typeof data.ts.toDate === "function") {
        date.textContent = " ♡ " + data.ts.toDate().toLocaleDateString();
      }
      message.appendChild(date);
      list.appendChild(message);
    });
  },
  function (error) {
    clearTimeout(timeout);
    console.error("failed to load wishes:", error);
    status.textContent = "oops, could not load wishes (>_<)";
  }
);

// send a wish (only when signed in)
sendButton.onclick = async function () {
  var value = textInput.value.trim();
  if (!value || !auth.currentUser) return;
  sendButton.disabled = true;
  try {
    await addDoc(messages, { text: value.slice(0, 300), ts: serverTimestamp() });
    textInput.value = "";
  } catch (error) {
    console.error("Failed to send wish:", error);
    status.textContent = "oops, could not send (>_<) plz try again!";
  } finally {
    sendButton.disabled = !auth.currentUser;
  }
};
