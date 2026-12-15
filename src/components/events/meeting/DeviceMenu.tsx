// src/components/events/meeting/DeviceMenu.tsx
import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import {
  faGear,
  faVideo,
  faMicrophone,
  faCheck,
} from "@fortawesome/free-solid-svg-icons";
import type { MediaDeviceList, SelectedDevices } from "../../../types";

interface DeviceMenuProps {
  availableDevices?: MediaDeviceList | null;
  selectedDevices?: SelectedDevices | null;
  onSwitch: (kind: string, deviceId: string) => void;
  onRefresh?: () => void;
  buttonClass?: string;
  showCamera?: boolean;
}

interface DeviceGroup {
  kind: string;
  icon: IconProp;
  label: string;
  devices: MediaDeviceInfo[];
  selectedId?: string | null;
}

const DeviceMenu = ({
  availableDevices,
  selectedDevices,
  onSwitch,
  onRefresh,
  buttonClass = "",
  showCamera = true,
}: DeviceMenuProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    onRefresh?.();
    const onClickAway = (e: globalThis.MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickAway);
    return () => document.removeEventListener("mousedown", onClickAway);
  }, [open, onRefresh]);

  const groups: DeviceGroup[] = [
    ...(showCamera
      ? [
          {
            kind: "camera",
            icon: faVideo,
            label: "Camera",
            devices: availableDevices?.cameras || [],
            selectedId: selectedDevices?.cameraId,
          },
        ]
      : []),
    {
      kind: "microphone",
      icon: faMicrophone,
      label: "Microphone",
      devices: availableDevices?.microphones || [],
      selectedId: selectedDevices?.microphoneId,
    },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Devices"
        className={
          buttonClass ||
          "w-11 h-11 rounded-full flex items-center justify-center bg-vgswhite/10 text-vgswhite hover:bg-vgswhite/20 transition-colors active:scale-95"
        }
      >
        <FontAwesomeIcon icon={faGear} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-64 max-w-[calc(100vw-2rem)] bg-vgsblack/95 backdrop-blur-md border border-vgswhite/15 rounded-xl shadow-lg overflow-hidden z-20"
          >
            {groups.map((group) => (
              <div
                key={group.kind}
                className="p-2 border-b border-vgswhite/10 last:border-b-0"
              >
                <div className="flex items-center gap-2 px-2 py-1 text-xs font-medium text-vgswhite/60">
                  <FontAwesomeIcon icon={group.icon} /> {group.label}
                </div>
                {group.devices.length === 0 ? (
                  <p className="px-2 py-1.5 text-xs text-vgswhite/40">
                    No devices found
                  </p>
                ) : (
                  group.devices.map((device, i) => {
                    const active = device.deviceId === group.selectedId;
                    return (
                      <button
                        key={device.deviceId || i}
                        type="button"
                        onClick={() => {
                          onSwitch(group.kind, device.deviceId);
                          setOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-left text-xs transition-colors ${
                          active
                            ? "bg-vgswhite/10 text-vgswhite"
                            : "text-vgswhite/80 hover:bg-vgswhite/10"
                        }`}
                      >
                        <span className="truncate">
                          {device.label || `${group.label} ${i + 1}`}
                        </span>
                        {active && (
                          <FontAwesomeIcon
                            icon={faCheck}
                            className="text-green-400 shrink-0"
                          />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DeviceMenu;
