import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GithubAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, doc, writeBatch, increment, query, orderBy, limit, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCkjYJeNk8oZfH8tu6-LiXZYPQLz9CkkJA",
  authDomain: "xmas-walls-9cdba.firebaseapp.com",
  projectId: "xmas-walls-9cdba",
  appId: "1:749445501606:web:c8513bc117e556a065da67"
};
const OWNER_UID = "TyXieTOnGASWARatO5rqwwBKLup2";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const messages = collection(db, "messages");
const statsRef = doc(db, "stats", "wishes");

const list = document.getElementById("list");
const status = document.getElementById("status");
const countEl = document.getElementById("count");
const textInput = document.getElementById("t");
const sendButton = document.getElementById("b");
const authButton = document.getElementById("auth");

let unsubscribe = null;

// public counter (everyone can see this)
onSnapshot(
  statsRef,
  function (snap) {
    var n = snap.exists() ? Number(snap.data().count) || 0 : 0;
    countEl.textContent = n + (n === 1 ? " wish" : " wishes") + " sent so far ♡";
  },
  function () { countEl.textContent = ""; }
);

authButton.onclick = async function () {
  try {
    if (auth.currentUser) {
      await signOut(auth);
    } else {
      status.textContent = "opening GitHub…";
      await signInWithPopup(auth, new GithubAuthProvider());
    }
  } catch (error) {
    console.error("Auth failed:", error);
    status.textContent = "sign in error: " + (error.code || error.message);
  }
};

// only the owner loads the actual wishes
function showWishes() {
  status.textContent = "loading wishes…";
  unsubscribe = onSnapshot(
    query(messages, orderBy("ts", "desc"), limit(200)),
    function (snapshot) {
      status.textContent = snapshot.empty ? "no wishes yet ‧˚꒰🐾୭ ˚. ᵎᵎ" : "";
      list.textContent = "";
      snapshot.docs.forEach(function (d) {
        var data = d.data() || {};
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

        var from = document.createElement("small");
        from.textContent = data.uid
          ? " from: " + (data.name || "(no name set)") + " · id " + data.uid
          : " from: (sender unknown, sent before names were saved)";
        message.appendChild(from);

        list.appendChild(message);
      });
    },
    function (error) {
      console.error("Failed to load wishes:", error);
      status.textContent = "oops, could not load wishes (>_<)";
    }
  );
}

onAuthStateChanged(auth, function (user) {
  sendButton.disabled = !user;
  authButton.textContent = user ? "sign out" : "sign in with GitHub to send";

  if (unsubscribe) { unsubscribe(); unsubscribe = null; }
  list.textContent = "";

  if (user && user.uid === OWNER_UID) {
    showWishes();
  } else if (user) {
    status.textContent = "";
  } else {
    status.textContent = "sign in with GitHub to send a wish ♡";
  }
});

// send: saves the wish and adds 1 to the counter in one go
sendButton.onclick = async function () {
  var user = auth.currentUser;
  var value = textInput.value.trim();
  if (!value || !user) return;
  sendButton.disabled = true;
  try {
    const batch = writeBatch(db);
    batch.set(doc(messages), {
      text: value.slice(0, 300),
      ts: serverTimestamp(),
      uid: user.uid,
      name: String(user.displayName || "").slice(0, 100)
    });
    batch.set(statsRef, { count: increment(1) }, { merge: true });
    await batch.commit();
    textInput.value = "";
    if (user.uid !== OWNER_UID) {
      status.textContent = "your wish was sent ! ♡ thank you ‧˚꒰🐾୭ ˚. ᵎᵎ";
    }
  } catch (error) {
    console.error("Failed to send wish:", error);
    status.textContent = "oops, could not send (>_<) plz try again!";
  } finally {
    sendButton.disabled = !auth.currentUser;
  }
};
