(async function () {
  var list = document.getElementById("list");
  var status = document.getElementById("status");
  var textInput = document.getElementById("t");
  var sendButton = document.getElementById("b");
  var signInMsg = "oops, you need to sign in to claude.ai to see and send wishes (>_<)";

  sendButton.disabled = true;

  var db = null, messages = null;
  try {
    db = await claude.use("db");
  } catch (error) {
    console.error("database initialization failed:", error);
  }
  if (!db) {
    status.textContent = signInMsg;
    return;
  }
  messages = db.collection("messages");

  var timeout = setTimeout(function () {
    status.textContent = "oops, could not load wishes (>_<) try refreshing!";
  }, 10000);

  messages.orderBy("ts", "desc").limit(200).onSnapshot(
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
        if (typeof data.ts === "number") {
          date.textContent = " ♡ " + new Date(data.ts).toLocaleDateString();
        }
        message.appendChild(date);
        list.appendChild(message);
      });
    },
    function (error) {
      clearTimeout(timeout);
      console.error("Failed to load wishes:", error);
      status.textContent = "oops, could not load wishes (>_<)";
    }
  );

  sendButton.disabled = false;

  sendButton.onclick = async function () {
    var value = textInput.value.trim();
    if (!value) return;
    sendButton.disabled = true;
    try {
      await messages.add({ text: value.slice(0, 300), ts: Date.now() });
      textInput.value = "";
    } catch (error) {
      console.error("Failed to send wish:", error);
      status.textContent = "oops, could not send (>_<) plz try again!";
    } finally {
      sendButton.disabled = false;
    }
  };
})();
