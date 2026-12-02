import { useState } from "react";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  // -----------------------------
  // Chat with AI
  // -----------------------------
  const askAI = async () => {
    if (!message.trim()) return;

    const userMessage = message;

    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        text: userMessage,
      },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
        }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: data.response || data.error,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "Unable to connect to backend.",
        },
      ]);
    }

    setLoading(false);
  };

  // -----------------------------
  // Upload Financial File
  // -----------------------------
  const uploadFile = async () => {
    if (!selectedFile) {
      alert("Please choose a CSV or Excel file.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const res = await fetch("http://127.0.0.1:8000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setAnalysis(data);
    } catch (err) {
      alert("Upload failed.");
    }
  };

  return (
    <div
      style={{
        maxWidth: "1000px",
        margin: "30px auto",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1>🚀 FinPilot AI</h1>
      <h3>AI Financial Copilot for NABARD</h3>

      <hr />

      {/* Upload Section */}

      <h2>📂 Upload Financial Statement</h2>

      <input
        type="file"
        accept=".csv,.xlsx"
        onChange={(e) => setSelectedFile(e.target.files[0])}
      />

      <button
        onClick={uploadFile}
        style={{
          marginLeft: "10px",
          padding: "10px",
        }}
      >
        Upload & Analyze
      </button>

      {analysis && (
        <div
          style={{
            marginTop: "20px",
            background: "#f4f4f4",
            padding: "15px",
            borderRadius: "10px",
          }}
        >
          <h3>📊 Analysis</h3>

          <p>
            <b>Filename:</b> {analysis.filename}
          </p>

          <p>
            <b>Rows:</b> {analysis.rows}
          </p>

          <p>
            <b>Columns:</b>
          </p>

          <ul>
            {analysis.columns &&
              analysis.columns.map((col, index) => (
                <li key={index}>{col}</li>
              ))}
          </ul>

          <h4>Preview</h4>

          <pre
            style={{
              background: "white",
              padding: "10px",
              overflowX: "auto",
            }}
          >
            {JSON.stringify(analysis.preview, null, 2)}
          </pre>
        </div>
      )}

      <hr />

      {/* Chat Section */}

      <h2>💬 Chat with FinPilot AI</h2>

      <div
        style={{
          height: "350px",
          overflowY: "auto",
          border: "1px solid lightgray",
          padding: "15px",
          borderRadius: "10px",
          background: "#fafafa",
        }}
      >
        {messages.length === 0 ? (
          <p>Ask anything about finance...</p>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              style={{
                marginBottom: "15px",
                textAlign: msg.sender === "user" ? "right" : "left",
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  padding: "10px",
                  borderRadius: "10px",
                  background:
                    msg.sender === "user" ? "#DCF8C6" : "#EEEEEE",
                  maxWidth: "75%",
                  whiteSpace: "pre-wrap",
                }}
              >
                <b>{msg.sender === "user" ? "👤 You" : "🤖 FinPilot"}</b>

                <br />

                {msg.text}
              </div>
            </div>
          ))
        )}

        {loading && <p>🤖 Thinking...</p>}
      </div>

      <br />

      <textarea
        rows="4"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Ask anything about finance..."
        style={{
          width: "100%",
          padding: "10px",
          fontSize: "16px",
        }}
      />

      <br />
      <br />

      <button
        onClick={askAI}
        disabled={loading}
        style={{
          padding: "12px 25px",
          background: "#1976d2",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        {loading ? "Thinking..." : "Send"}
      </button>
    </div>
  );
}

export default App;