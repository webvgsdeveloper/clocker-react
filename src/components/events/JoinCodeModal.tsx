// src/components/events/JoinCodeModal.tsx
import type { FormEvent, MouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faRightToBracket } from "@fortawesome/free-solid-svg-icons";
import Button from "../common/Button";
import Input from "../common/Input";

interface JoinCodeModalProps {
  isOpen?: boolean;
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

// Lightweight modal to join a meeting room by its code.
const JoinCodeModal = ({
  isOpen,
  value,
  onChange,
  onClose,
  onSubmit,
}: JoinCodeModalProps) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-vgsblack/60 backdrop-blur-xs flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 10 }}
          onClick={(e: MouseEvent) => e.stopPropagation()}
          className="bg-vgswhite rounded-xl p-6 shadow-[0_12px_40px_rgb(12,34,75,0.1)] max-w-sm w-full border border-vgsgray/20 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-vgsdarkblue/10 flex items-center justify-center text-vgsdarkblue">
                <FontAwesomeIcon icon={faRightToBracket} />
              </div>
              <h3 className="font-semibold text-vgsdarkblue">Join with code</h3>
            </div>
            <Button
              variant="transparent"
              size="md"
              icon={faXmark}
              animation="shrink"
              onClick={onClose}
            />
          </div>

          <p className="text-sm text-vgsblack/70">
            Enter the meeting room code.
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            <Input
              label="Meeting code"
              placeholder="clk-xxxx-xxx"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              autoFocus
              required
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="gray" size="md" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="blue"
                size="md"
                disabled={!value.trim()}
                icon={faRightToBracket}
              >
                Join
              </Button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

export default JoinCodeModal;
