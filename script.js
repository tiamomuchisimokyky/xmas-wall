(async function () {
  const list = document.getElementById("list");
  const status = document.getElementById("status");
  const textInput = document.getElementById("t");
  const sendButton = document.getElementById("b");

  sendButton.disabled = true;

  let db;
  let messages;

  try {
    db = await claude.use("db");
    messages = db.collection("messages");
  } catch (error) {
    console.error("database initialization failed:", error);
    status.textContent =
      "oops, database could not be initialized (>_<)";
      "sign in to aicloud to send a message :CC" ;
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
        console.error("F
        failed to load wishes:", error);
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
      console.error("failed to send wish:", error);
      status.textContent =
        "oops, could not send (>_<) plz try again!";
    } finally {
      sendButton.disabled = false;
    }
  };
})();
