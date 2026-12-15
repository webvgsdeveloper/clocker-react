// src/components/call/CallManager.tsx
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValue } from "framer-motion";
import { useCall } from "../../contexts/CallContext";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Button from "../common/Button";
import Image from "../common/Image";
import {
  faMicrophoneSlash,
  faRotateRight,
  faWindowMaximize,
  faWindowMinimize,
} from "@fortawesome/free-solid-svg-icons";
import RemoteAudioStream from "../common/RemoteAudioStream";
import { formatSecondsToTime, shortenName } from "../../utils/formatters";
import IncomingCallModal from "./IncomingCallModal";
import CallControlsBar from "./CallControlsBar";

const CallManager = () => {
  const { user } = useAuth();
  const {
    callStatus,
    callType,
    callerInfo,
    stream,
    remoteStream,
    streamVersion,
    isMuted,
    isCamOff,
    remoteCamOff,
    isScreenSharing,
    isReconnecting,
    availableDevices,
    selectedDevices,
    resumableCall,
    acceptCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
    refreshDevices,
    switchDevice,
    resumeCall,
    discardResumableCall,
  } = useCall();

  const [isMinimized, setIsMinimized] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  // Drag offset for the minimized thumbnail; reset on maximize so the full
  // screen stage is never left translated off-viewport.
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);

  const toggleMinimize = () => {
    if (isMinimized) {
      dragX.set(0);
      dragY.set(0);
    }
    setIsMinimized((v) => !v);
  };

  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const callingPreviewVideoRef = useRef<HTMLVideoElement>(null);

  // Prevent leaving during call
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (callStatus !== "idle") {
        e.preventDefault();
        e.returnValue =
          "Are you sure you want to leave or reload? The call will pause.";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [callStatus]);

  // Lock background scroll while the call fills the screen (not when minimized).
  useEffect(() => {
    if ((callStatus === "active" || callStatus === "calling") && !isMinimized) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [callStatus, isMinimized]);

  // Duration timer
  useEffect(() => {
    if (callStatus !== "active") {
      setCallDuration(0);
      return;
    }
    const interval = setInterval(() => {
      setCallDuration((sec) => sec + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [callStatus]);

  const formatTimer = (totalSeconds: number) => formatSecondsToTime(totalSeconds);

  // Bind remote video stream directly (muted={true} avoids browser autoplay block)
  useEffect(() => {
    const videoEl = remoteVideoRef.current;
    if (videoEl && remoteStream) {
      if (videoEl.srcObject !== remoteStream) {
        videoEl.srcObject = remoteStream;
      }
      videoEl.play().catch((err) => {
        console.warn("[CallManager] Remote video play was deferred or blocked:", err);
      });
    }
  }, [remoteStream, streamVersion, callStatus]);

  // Bind local video stream in PiP
  useEffect(() => {
    const videoEl = localVideoRef.current;
    if (videoEl && stream && (callStatus === "active" || callStatus === "calling")) {
      if (videoEl.srcObject !== stream) {
        videoEl.srcObject = stream;
      }
      videoEl.play().catch(() => {});
    }
  }, [stream, callStatus, isCamOff, isScreenSharing]);

  // Bind local stream to calling preview
  useEffect(() => {
    const videoEl = callingPreviewVideoRef.current;
    if (videoEl && stream && callStatus === "calling") {
      if (videoEl.srcObject !== stream) {
        videoEl.srcObject = stream;
      }
      videoEl.play().catch(() => {});
    }
  }, [stream, callStatus]);

  const handleToggleScreenShare = async () => {
    if (isScreenSharing) {
      await stopScreenShare();
    } else {
      await startScreenShare();
    }
  };

  // Check if remote video track is active (matches MeetingRoom pattern)
  const hasRemoteVideo =
    callType === "video" &&
    !remoteCamOff &&
    !!remoteStream &&
    remoteStream.getVideoTracks().some((t) => t.enabled);

  // Check if local video track is active
  const hasLocalVideo =
    !isCamOff &&
    !!stream &&
    stream.getVideoTracks().some((t) => t.enabled);

  return (
    <>
      {/* Persistent Remote Audio Stream: ALWAYS mounted in DOM just like MeetingRoom.jsx */}
      <RemoteAudioStream stream={remoteStream} streamVersion={streamVersion} isAudioMuted={false} />

      <AnimatePresence>
        {/* Banner: Resumable Call prompt after page reload */}
        {callStatus === "idle" && resumableCall && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-6 right-6 z-10005 bg-vgsblack/95 backdrop-blur-xl border border-vgswhite/15 shadow-lg rounded-xl p-4 w-84 max-w-[calc(100vw-1.5rem)] text-vgswhite pointer-events-auto"
          >
            <div className="flex items-center gap-3 mb-2.5">
              <Image
                src={api.getFileUrl(
                  resumableCall.targetAvatar,
                  resumableCall.targetName,
                )}
                alt={resumableCall.targetName}
                className="w-11 h-11 rounded-full object-cover border-2 border-vgsdarkblue"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-medium text-vgswhite/60">
                  Previous call detected
                </span>
                <h5 className="text-sm font-semibold truncate">
                  {shortenName(resumableCall.targetName)}
                </h5>
              </div>
            </div>
            <p className="text-xs text-vgswhite/70 mb-3">
              You had a call in progress before reloading. Resume it?
            </p>
            <div className="flex gap-2">
              <Button
                variant="none"
                onClick={resumeCall}
                icon={faRotateRight}
                className="flex-1 bg-green-500 hover:bg-green-600 text-vgswhite py-2 rounded-lg text-xs font-semibold transition-colors"
              >
                Resume call
              </Button>
              <Button
                variant="none"
                onClick={discardResumableCall}
                className="bg-vgswhite/10 hover:bg-vgswhite/20 text-vgswhite px-3 py-2 rounded-lg text-xs transition-colors"
              >
                Discard
              </Button>
            </div>
          </motion.div>
        )}

        {/* Incoming Call Notification */}
        {callStatus === "receiving" && (
          <IncomingCallModal
            callerInfo={callerInfo}
            callType={callType}
            acceptCall={acceptCall}
            rejectCall={rejectCall}
          />
        )}

        {/* Active & Calling Screen: Unified single-mounted container that toggles between full stage and floating PiP */}
        {(callStatus === "active" || callStatus === "calling") && (
          <motion.div
            drag={isMinimized}
            dragMomentum={false}
            dragConstraints={{
              left: -(window.innerWidth - 380),
              right: 20,
              top: -(window.innerHeight - 280),
              bottom: 20,
            }}
            style={isMinimized ? { x: dragX, y: dragY } : { x: 0, y: 0 }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 240 }}
            className={`fixed ${
              isMinimized
                ? "bottom-6 right-6 z-10003 w-87.5 sm:w-95 max-w-[calc(100vw-1.5rem)] h-62.5 sm:h-67.5 rounded-xl border border-vgswhite/15 shadow-lg overflow-hidden"
                : "inset-0 z-10002 w-screen h-screen rounded-none"
            } bg-vgsblack flex flex-col text-vgswhite select-none pointer-events-auto overflow-hidden`}
          >
            {/* Header Bar */}
            <header
              className={`px-4 ${
                isMinimized ? "py-2 cursor-grab active:cursor-grabbing" : "py-3.5"
              } bg-vgsblack/90 backdrop-blur-md border-b border-vgswhite/10 flex items-center justify-between shrink-0 z-20`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative">
                  <Image
                    src={api.getFileUrl(callerInfo?.avatar, callerInfo?.name)}
                    alt={callerInfo?.name}
                    className={`${
                      isMinimized ? "w-6 h-6" : "w-9 h-9"
                    } rounded-full object-cover border border-vgswhite/20`}
                  />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 ${
                      isMinimized ? "w-2 h-2" : "w-3 h-3"
                    } rounded-full border-2 border-vgsblack ${
                      callStatus === "active"
                        ? "bg-green-500"
                        : "bg-yellow-400 animate-ping"
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <h4
                    className={`font-semibold text-vgswhite truncate ${
                      isMinimized ? "text-xs max-w-37.5" : "text-sm max-w-50 sm:max-w-md"
                    }`}
                  >
                    {shortenName(callerInfo?.name) || "Contact"}
                  </h4>
                  {!isMinimized && (
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-vgswhite/60">
                        {callStatus === "active"
                          ? isReconnecting
                            ? "Reconnecting..."
                            : "In 1-on-1 call"
                          : "Calling..."}
                      </span>
                      {callStatus === "active" && !isReconnecting && (
                        <span className="text-[11px] font-mono text-green-400 font-semibold">
                          {formatTimer(callDuration)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Header Actions */}
              <div className="flex items-center gap-2">
                {isMinimized && callStatus === "active" && (
                  <span className="text-[11px] font-mono text-green-400 font-semibold mr-1">
                    {formatTimer(callDuration)}
                  </span>
                )}
                <Button
                  variant="none"
                  onClick={toggleMinimize}
                  icon={isMinimized ? faWindowMaximize : faWindowMinimize}
                  className="bg-vgswhite/10 hover:bg-vgswhite/20 text-vgswhite px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                  title={isMinimized ? "Maximize" : "Minimize"}
                >
                  <span className="hidden sm:inline">
                    {isMinimized ? "Maximize" : "Minimize"}
                  </span>
                </Button>
              </div>
            </header>

            {/* Video Viewport Stage */}
            <main className="relative flex-1 bg-vgsblack flex items-center justify-center overflow-hidden">
              {callStatus === "calling" ? (
                /* Dialing / Ringing preview */
                <div className="relative w-full h-full flex flex-col items-center justify-center bg-vgsblack p-4">
                  {callType === "video" && stream && (
                    <video
                      ref={callingPreviewVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="absolute inset-0 w-full h-full object-cover -scale-x-100 opacity-20 blur-sm"
                    />
                  )}

                  <div className="relative z-10 flex flex-col items-center max-w-sm text-center">
                    <div className="relative mb-4">
                      <div className="absolute inset-0 rounded-full bg-vgsdarkblue/30 animate-ping" />
                      <Image
                        src={api.getFileUrl(
                          callerInfo?.avatar,
                          callerInfo?.name,
                        )}
                        alt={callerInfo?.name}
                        className={`${
                          isMinimized ? "w-16 h-16" : "w-28 h-28 sm:w-36 sm:h-36"
                        } rounded-full object-cover border-4 border-vgsdarkblue relative z-10`}
                      />
                    </div>

                    <span className="text-xs font-medium text-vgswhite/70 mb-1">
                      {callType === "video" ? "Video call" : "Voice call"}
                    </span>
                    <h2
                      className={`${
                        isMinimized ? "text-base" : "text-2xl"
                      } font-semibold text-vgswhite mb-1`}
                    >
                      {shortenName(callerInfo?.name) || "Contact"}
                    </h2>
                    <p className="text-xs text-vgswhite/70 flex items-center gap-2 mb-4">
                      <span className="w-2 h-2 rounded-full bg-yellow-400 animate-ping" />
                      Waiting for answer...
                    </p>
                  </div>
                </div>
              ) : (
                /* Active Call Stage */
                <>
                  {/* Remote Video Stream: ALWAYS mounted in DOM, muted={true} so browser never blocks video */}
                  <video
                    ref={remoteVideoRef}
                    autoPlay
                    playsInline
                    muted={true}
                    onLoadedMetadata={() => remoteVideoRef.current?.play().catch(() => {})}
                    className={`w-full h-full ${
                      isMinimized ? "object-cover" : "object-contain bg-vgsblack"
                    } ${hasRemoteVideo ? "block" : "hidden"}`}
                  />

                  {/* Remote Avatar Fallback if camera is off */}
                  {!hasRemoteVideo && (
                    <div className="flex flex-col items-center justify-center p-4 text-center">
                      <div className="relative mb-3">
                        <div
                          className={`${
                            isMinimized ? "w-16 h-16" : "w-32 h-32 sm:w-40 sm:h-40"
                          } rounded-full bg-vgswhite/5 border-4 border-vgswhite/10 flex items-center justify-center overflow-hidden`}
                        >
                          <Image
                            src={api.getFileUrl(
                              callerInfo?.avatar,
                              callerInfo?.name,
                            )}
                            alt={callerInfo?.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                      <h3
                        className={`${
                          isMinimized ? "text-sm" : "text-xl sm:text-2xl"
                        } font-semibold text-vgswhite mb-1`}
                      >
                        {shortenName(callerInfo?.name) || "Contact"}
                      </h3>
                      {!isMinimized && (
                        <span className="text-xs sm:text-sm text-vgswhite/50">
                          {callType === "audio"
                            ? "Voice call in progress"
                            : "Camera off"}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Reconnecting Overlay */}
                  {isReconnecting && (
                    <div className="absolute inset-0 bg-vgsblack/80 backdrop-blur-md flex flex-col items-center justify-center z-30 p-4">
                      <div className="w-10 h-10 rounded-full border-4 border-yellow-400 border-t-transparent animate-spin mb-3" />
                      <h4 className="text-base font-semibold text-vgswhite mb-1">
                        Reconnecting...
                      </h4>
                      <p className="text-xs text-vgswhite/60 text-center max-w-xs">
                        Syncing connection with the other user.
                      </p>
                    </div>
                  )}

                  {/* Local PiP Preview Box */}
                  {callType === "video" && (
                    <motion.div
                      layout
                      className={`absolute ${
                        isMinimized
                          ? "bottom-2 right-2 w-24 aspect-video rounded-lg"
                          : "bottom-24 sm:bottom-28 right-5 sm:right-8 z-20 w-36 sm:w-56 aspect-video rounded-xl"
                      } bg-vgsblack overflow-hidden border-2 border-vgswhite/20 shadow-lg group`}
                    >
                      {hasLocalVideo ? (
                        <video
                          ref={localVideoRef}
                          autoPlay
                          playsInline
                          muted
                          className={`w-full h-full ${
                            isScreenSharing
                              ? "object-contain bg-vgsblack"
                              : "object-cover -scale-x-100"
                          }`}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-vgsblack p-1.5 text-center">
                          <Image
                            src={api.getFileUrl(
                              user?.profile_picture,
                              user?.nombre,
                            )}
                            alt={user?.nombre || "You"}
                            className="w-7 h-7 rounded-full object-cover mb-1 border border-vgswhite/20"
                          />
                          <span className="text-[9px] text-vgswhite/60">Off</span>
                        </div>
                      )}

                      <div className="absolute bottom-1.5 left-2 bg-vgsblack/60 backdrop-blur-sm px-1.5 py-0.5 rounded text-[9px] font-medium text-vgswhite/90 flex items-center gap-1">
                        {isMuted && (
                          <FontAwesomeIcon
                            icon={faMicrophoneSlash}
                            className="text-vgsred text-[8px]"
                          />
                        )}
                        <span>You</span>
                      </div>

                      {isScreenSharing && (
                        <span className="absolute top-1 right-1 bg-vgsdarkblue text-vgswhite text-[8px] font-semibold px-1.5 py-0.5 rounded">
                          Screen
                        </span>
                      )}
                    </motion.div>
                  )}
                </>
              )}
            </main>

            {/* Bottom Controls Bar */}
            <CallControlsBar
              isMinimized={isMinimized}
              toggleMute={toggleMute}
              isMuted={isMuted}
              callType={callType}
              toggleVideo={toggleVideo}
              isCamOff={isCamOff}
              callStatus={callStatus}
              handleToggleScreenShare={handleToggleScreenShare}
              isScreenSharing={isScreenSharing}
              endCall={endCall}
              availableDevices={availableDevices}
              selectedDevices={selectedDevices}
              onSwitchDevice={switchDevice}
              onRefreshDevices={refreshDevices}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CallManager;
