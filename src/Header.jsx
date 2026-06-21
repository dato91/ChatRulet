import { signOut } from "firebase/auth";
import { auth } from "./firebase";

function Header({ user, showUploadForm, setShowUploadForm, totalProjects }) {
  const agentName = user.displayName || user.email.split('@')[0];

  return (
    <header className="dashboard-header">
      <div className="agent-info">
        <h1>AGENT: {agentName}</h1>
        <p style={{ fontSize: '10px', color: '#10b981', marginTop: '5px', letterSpacing: '1px' }}>
          TOTAL_DATA_UNITS: [{totalProjects}]
        </p>
      </div>
      <div className="header-buttons">
        <button 
          onClick={() => setShowUploadForm(!showUploadForm)} 
          className="add-project-btn"
        >
          {showUploadForm ? 'CLOSE_FILE' : 'ADD NEW PROJECT'}
        </button>
        <button 
          onClick={() => signOut(auth)} 
          className="logout-btn"
        >
          TERMINATE_SESSION
        </button>
      </div>
    </header>
  );
}

export default Header;