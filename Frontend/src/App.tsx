import { ChatProvider } from "./context/ChatContext";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import "./App.css";

export default function App() {
  return (
    <ChatProvider>
      <div className="app-layout">
        <Sidebar />
        <ChatWindow />
      </div>
    </ChatProvider>
  );
}
