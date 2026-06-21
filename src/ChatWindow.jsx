export function ChatWindow({
  user,
  activeChatUser,
  chatMessages,
  newMsgText,
  onClose,
  onMessageChange,
  onSendMessage,
}) {
  if (!activeChatUser) return null;

  return (
    <div className="cyber-chat-window">
      <div className="chat-header">
        <span>// CHAT_WITH: {activeChatUser.name}</span>
        <button onClick={onClose}>[X]</button>
      </div>
      <div className="chat-messages-box">
        {chatMessages.length === 0 ? (
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "11px",
              textAlign: "center",
              marginTop: "20px",
            }}
          >
            NO MESSAGES YET. SAY HELLO!
          </p>
        ) : (
          chatMessages.map((message) => (
            <div
              key={message.id}
              className={`chat-bubble ${
                message.senderId === user.uid ? "me" : "them"
              }`}
            >
              <span className="chat-sender">{message.senderName}:</span>
              <p className="chat-text" style={{ margin: 0 }}>
                {message.text}
              </p>
            </div>
          ))
        )}
      </div>
      <form onSubmit={onSendMessage} className="chat-form">
        <input
          type="text"
          placeholder="Type secure message..."
          value={newMsgText}
          onChange={(e) => onMessageChange(e.target.value)}
          className="form-input"
          style={{ margin: 0, padding: "8px", fontSize: "12px" }}
        />
        <button
          type="submit"
          className="save-btn"
          style={{ padding: "8px 12px" }}
        >
          SEND
        </button>
      </form>
    </div>
  );
}
