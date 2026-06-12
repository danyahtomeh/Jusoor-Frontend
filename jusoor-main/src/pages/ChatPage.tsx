import { useParams, useNavigate } from "react-router-dom";
import ChatPanel from "@/components/ChatPanel";

const ChatPage = () => {
  const { contactId = "" } = useParams<{ contactId: string }>();
  const navigate = useNavigate();
  const decoded = decodeURIComponent(contactId);

  return (
    <div className="h-dvh pt-16 flex flex-col">
      <div className="flex-1 min-h-0">
        <ChatPanel
          contactId={decoded}
          contactName={decoded}
          fullPage
          onClose={() => navigate("/dashboard")}
        />
      </div>
    </div>
  );
};

export default ChatPage;
