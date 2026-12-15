// src/components/call/CallControlsBar.tsx
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPhoneSlash,
  faMicrophone,
  faMicrophoneSlash,
  faVideo,
  faVideoSlash,
  faDisplay,
} from "@fortawesome/free-solid-svg-icons";
import DeviceMenu from "../events/meeting/DeviceMenu";
import type { MediaDeviceList, SelectedDevices } from "../../types";

interface CallControlsBarProps {
  isMinimized?: boolean;
  toggleMute: () => void;
  isMuted?: boolean;
  callType?: string | null;
  toggleVideo: () => void;
  isCamOff?: boolean;
  callStatus?: string;
  handleToggleScreenShare: () => void;
  isScreenSharing?: boolean;
  endCall: () => void;
  availableDevices?: MediaDeviceList | null;
  selectedDevices?: SelectedDevices | null;
  onSwitchDevice: (kind: string, deviceId: string) => void;
  onRefreshDevices?: () => void;
}

const CallControlsBar = ({
  isMinimized,
  toggleMute,
  isMuted,
  callType,
  toggleVideo,
  isCamOff,
  callStatus,
  handleToggleScreenShare,
  isScreenSharing,
  endCall,
  availableDevices,
  selectedDevices,
  onSwitchDevice,
  onRefreshDevices,
}: CallControlsBarProps) => {
  const circle = isMinimized
    ? "w-9 h-9 text-xs"
    : "w-12 h-12 sm:w-14 sm:h-14 text-base sm:text-lg";

  return (
    <footer
      className={`${
        isMinimized ? "p-2 bg-vgsblack/95 border-t border-vgswhite/10" : "p-4 sm:p-6"
      } flex justify-center items-center shrink-0 z-20`}
    >
      <div
        className={
          isMinimized
            ? "flex items-center gap-3"
            : "bg-vgsblack/95 backdrop-blur-xl border border-vgswhite/15 px-6 sm:px-8 py-3 rounded-full shadow-lg flex items-center gap-3 sm:gap-5"
        }
      >
        {/* Microphone */}
        <button
          type="button"
          onClick={toggleMute}
          className={`${circle} rounded-full flex items-center justify-center transition-colors active:scale-95 ${
            isMuted
              ? "bg-vgsred hover:bg-vgsred/90 text-vgswhite"
              : "bg-vgswhite/10 hover:bg-vgswhite/20 text-vgswhite"
          }`}
          title={isMuted ? "Unmute microphone" : "Mute microphone"}
        >
          <FontAwesomeIcon icon={isMuted ? faMicrophoneSlash : faMicrophone} />
        </button>

        {/* Camera (video calls only) */}
        {callType === "video" && (
          <button
            type="button"
            onClick={toggleVideo}
            className={`${circle} rounded-full flex items-center justify-center transition-colors active:scale-95 ${
              isCamOff
                ? "bg-vgsred hover:bg-vgsred/90 text-vgswhite"
                : "bg-vgswhite/10 hover:bg-vgswhite/20 text-vgswhite"
            }`}
            title={isCamOff ? "Turn on camera" : "Turn off camera"}
          >
            <FontAwesomeIcon icon={isCamOff ? faVideoSlash : faVideo} />
          </button>
        )}

        {/* Screen share (active video calls only, hidden when minimized) */}
        {callType === "video" && callStatus === "active" && !isMinimized && (
          <button
            type="button"
            onClick={handleToggleScreenShare}
            className={`${circle} rounded-full flex items-center justify-center transition-colors active:scale-95 ${
              isScreenSharing
                ? "bg-vgsdarkblue text-vgswhite"
                : "bg-vgswhite/10 hover:bg-vgswhite/20 text-vgswhite"
            }`}
            title={isScreenSharing ? "Stop sharing screen" : "Share your screen"}
          >
            <FontAwesomeIcon icon={faDisplay} />
          </button>
        )}

        {/* Device selector (active calls, hidden when minimized) */}
        {callStatus === "active" && !isMinimized && (
          <DeviceMenu
            availableDevices={availableDevices}
            selectedDevices={selectedDevices}
            onSwitch={onSwitchDevice}
            onRefresh={onRefreshDevices}
            showCamera={callType === "video"}
            buttonClass={`${circle} rounded-full flex items-center justify-center bg-vgswhite/10 hover:bg-vgswhite/20 text-vgswhite transition-colors active:scale-95`}
          />
        )}

        {/* Hang up */}
        <button
          type="button"
          onClick={endCall}
          className={`${
            isMinimized
              ? "w-9 h-9 rounded-full text-xs"
              : "h-12 sm:h-14 px-6 sm:px-8 rounded-full text-sm sm:text-base gap-2.5"
          } bg-vgsred hover:bg-vgsred/90 text-vgswhite font-semibold flex items-center justify-center active:scale-95 transition-colors`}
          title="End call"
        >
          <FontAwesomeIcon icon={faPhoneSlash} />
          {!isMinimized && <span className="hidden sm:inline">Hang up</span>}
        </button>
      </div>
    </footer>
  );
};

export default CallControlsBar;
