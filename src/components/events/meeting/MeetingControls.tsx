// src/components/events/meeting/MeetingControls.tsx
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMicrophone,
  faMicrophoneSlash,
  faVideo,
  faVideoSlash,
  faDisplay,
  faPhoneSlash,
} from "@fortawesome/free-solid-svg-icons";
import DeviceMenu from "./DeviceMenu";
import type { MediaDeviceList, SelectedDevices } from "../../../types";

const circleBtn =
  "w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-base sm:text-lg transition-colors active:scale-95";

interface MeetingControlsProps {
  isAudioMuted?: boolean;
  toggleAudio: () => void;
  isVideoOff?: boolean;
  toggleVideo: () => void;
  allowScreenShare?: boolean;
  isScreenSharing?: boolean;
  startScreenShare: () => void;
  stopScreenShare: () => void;
  leaveMeeting: () => void;
  isHost?: boolean;
  endMeetingForAll: () => void;
  availableDevices?: MediaDeviceList | null;
  selectedDevices?: SelectedDevices | null;
  onSwitchDevice: (kind: string, deviceId: string) => void;
  onRefreshDevices?: () => void;
}

const MeetingControls = ({
  isAudioMuted,
  toggleAudio,
  isVideoOff,
  toggleVideo,
  allowScreenShare,
  isScreenSharing,
  startScreenShare,
  stopScreenShare,
  leaveMeeting,
  isHost,
  endMeetingForAll,
  availableDevices,
  selectedDevices,
  onSwitchDevice,
  onRefreshDevices,
}: MeetingControlsProps) => {
  return (
    <footer className="h-20 bg-vgsblack/95 backdrop-blur-md border-t border-vgswhite/10 px-4 sm:px-6 flex items-center justify-center shrink-0">
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Microphone */}
        <button
          type="button"
          onClick={toggleAudio}
          className={`${circleBtn} ${
            isAudioMuted
              ? "bg-vgsred text-vgswhite"
              : "bg-vgswhite/10 hover:bg-vgswhite/20 text-vgswhite"
          }`}
          title={isAudioMuted ? "Unmute microphone" : "Mute microphone"}
        >
          <FontAwesomeIcon icon={isAudioMuted ? faMicrophoneSlash : faMicrophone} />
        </button>

        {/* Camera */}
        <button
          type="button"
          onClick={toggleVideo}
          className={`${circleBtn} ${
            isVideoOff
              ? "bg-vgsred text-vgswhite"
              : "bg-vgswhite/10 hover:bg-vgswhite/20 text-vgswhite"
          }`}
          title={isVideoOff ? "Turn on camera" : "Turn off camera"}
        >
          <FontAwesomeIcon icon={isVideoOff ? faVideoSlash : faVideo} />
        </button>

        {/* Screen share */}
        {allowScreenShare && (
          <button
            type="button"
            onClick={isScreenSharing ? stopScreenShare : startScreenShare}
            className={`${circleBtn} ${
              isScreenSharing
                ? "bg-vgsdarkblue text-vgswhite"
                : "bg-vgswhite/10 hover:bg-vgswhite/20 text-vgswhite"
            }`}
            title={isScreenSharing ? "Stop sharing screen" : "Share screen"}
          >
            <FontAwesomeIcon icon={faDisplay} />
          </button>
        )}

        {/* Device selector */}
        <DeviceMenu
          availableDevices={availableDevices}
          selectedDevices={selectedDevices}
          onSwitch={onSwitchDevice}
          onRefresh={onRefreshDevices}
          buttonClass={`${circleBtn} bg-vgswhite/10 hover:bg-vgswhite/20 text-vgswhite`}
        />

        {/* Leave / end */}
        <div className="flex items-center gap-2 pl-2 sm:pl-4 border-l border-vgswhite/15">
          <button
            type="button"
            onClick={leaveMeeting}
            className="px-5 sm:px-6 h-11 sm:h-12 rounded-full text-xs sm:text-sm font-semibold bg-vgsred hover:bg-vgsred/90 text-vgswhite flex items-center gap-2 transition-colors active:scale-95"
            title="Leave meeting"
          >
            <FontAwesomeIcon icon={faPhoneSlash} />
            <span className="hidden sm:inline">Leave</span>
          </button>

          {isHost && (
            <button
              type="button"
              onClick={endMeetingForAll}
              className="hidden sm:inline-flex px-3 py-2 text-xs text-vgsred/90 hover:text-vgsred font-medium"
              title="End meeting for all participants"
            >
              End for all
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};

export default MeetingControls;
