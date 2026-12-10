<script type="module">
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-analytics.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyCkjYJeNk8oZfH8tu6-LiXZYPQLz9CkkJA",
    authDomain: "xmas-walls-9cdba.firebaseapp.com",
    projectId: "xmas-walls-9cdba",
    storageBucket: "xmas-walls-9cdba.firebasestorage.app",
    messagingSenderId: "749445501606",
    appId: "1:749445501606:web:c8513bc117e556a065da67",
    measurementId: "G-Y8Y58HZ5V5"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);
</script>

async function () {
  var list = document.getElementById("list");
  var status = document.getElementById("status");
  var textInput = document.getElementById("t");
  var sendButton = document.getElementById("b");

  sendButton.disabled = true;

  let db;
  let messages;

  try {
    db = await claude.use("db");
    messages = db.collection("messages");
  } catch (error) {
    console.error("Database initialization failed:", error);
    status.textContent =
      "oops, database could not be initialized (>_<)";
      "sign in to github.com to send a message :CC" ;
    return;
  }

  const timeout = setTimeout(() => {
    status.textContent =
      "oops, could not load wishes (>_<) try refreshing!";
  }, 10000);

  messages
    .orderBy("ts", "desc")
    .limit(200)
    .onSnapshot(
      (snapshot) => {
        clearTimeout(timeout);

        if (snapshot.empty) {
          status.textContent =
            "no wishes yet. be the first ! ‧˚꒰🐾୭ ˚. ᵎᵎ";
        } else {
          status.textContent = "";
        }

        list.textContent = "";

        snapshot.docs.forEach((doc) => {
          const data = doc.data() || {};
          const messageText = String(data.text || "").trim();

          if (!messageText) return;

          const message = document.createElement("div");
          message.className = "msg";
          message.textContent = messageText;

          const date = document.createElement("small");

          if (typeof data.ts === "number") {
            date.textContent =
              " ♡ " + new Date(data.ts).toLocaleDateString();
          }

          message.appendChild(date);
          list.appendChild(message);
        });
      },
      (error) => {
        clearTimeout(timeout);
        console.error("Failed to load wishes:", error);
        status.textContent =
          "oops, could not load wishes (>_<)";
      }
    );

  sendButton.disabled = false;

  sendButton.onclick = async function () {
    const value = textInput.value.trim();

    if (!value) return;

    sendButton.disabled = true;

    try {
      await messages.add({
        text: value.slice(0, 300),
        ts: Date.now()
      });

      textInput.value = "";
      status.textContent = "";
    } catch (error) {
      console.error("Failed to send wish:", error);
      status.textContent =
        "oops, could not send (>_<) plz try again!";
    } finally {
      sendButton.disabled = false;
    }
  };
})();
