// src/components/call/IncomingCallModal.tsx
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone, faPhoneSlash, faVideo } from "@fortawesome/free-solid-svg-icons";
import Button from "../common/Button";
import Image from "../common/Image";
import api from "../../services/api";
import { shortenName } from "../../utils/formatters";

interface CallerInfo {
  name?: string;
  avatar?: string | null;
}

interface IncomingCallModalProps {
  callerInfo?: CallerInfo | null;
  callType?: string | null;
  acceptCall: () => void;
  rejectCall: () => void;
}

const IncomingCallModal = ({
  callerInfo,
  callType,
  acceptCall,
  rejectCall,
}: IncomingCallModalProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85, y: 30 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="fixed bottom-6 right-6 z-10005 pointer-events-auto"
    >
      <div className="bg-vgsblack/95 backdrop-blur-xl border border-vgswhite/15 shadow-lg rounded-xl p-5 w-84 max-w-[calc(100vw-1.5rem)] text-vgswhite flex flex-col items-center">
        <div className="relative mb-3">
          <Image
            src={api.getFileUrl(callerInfo?.avatar, callerInfo?.name)}
            alt={callerInfo?.name || "User"}
            className="w-16 h-16 rounded-full object-cover border-2 border-vgswhite/30"
          />
          <span className="absolute -bottom-1 -right-1 bg-green-500 text-vgswhite rounded-full p-1.5 flex items-center justify-center animate-bounce">
            <FontAwesomeIcon
              icon={callType === "video" ? faVideo : faPhone}
              className="text-xs"
            />
          </span>
        </div>

        <h4 className="text-base font-semibold truncate max-w-full text-center">
          {shortenName(callerInfo?.name) || "User"}
        </h4>
        <p className="text-xs text-vgswhite/60 mb-4 text-center">
          {callType === "video"
            ? "Incoming video call..."
            : "Incoming voice call..."}
        </p>

        <div className="flex gap-3 w-full">
          <Button
            variant="none"
            icon={faPhone}
            onClick={acceptCall}
            className="flex-1 bg-green-500 hover:bg-green-600 text-vgswhite py-2.5 rounded-lg text-xs font-semibold transition-colors active:scale-95 flex items-center justify-center gap-2"
          >
            Accept
          </Button>
          <Button
            variant="none"
            icon={faPhoneSlash}
            onClick={rejectCall}
            className="flex-1 bg-vgsred hover:bg-vgsred/90 text-vgswhite py-2.5 rounded-lg text-xs font-semibold transition-colors active:scale-95 flex items-center justify-center gap-2"
          >
            Decline
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default IncomingCallModal;
