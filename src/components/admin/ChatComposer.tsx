// src/components/admin/ChatComposer.tsx
import {
  useState,
  useRef,
  useEffect,
  Suspense,
  lazy,
  type FormEvent,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  faPaperPlane,
  faPaperclip,
  faTimes,
  faFaceSmile,
} from "@fortawesome/free-solid-svg-icons";
import Button from "../common/Button";
import Input from "../common/Input";
import Badge from "../common/Badge";
import Skeleton, { SkeletonGroup } from "../common/Skeleton";

const EmojiPicker = lazy(() => import("emoji-picker-react"));
// Type-only import keeps the picker lazily split.
import type { EmojiStyle, Theme, Categories } from "emoji-picker-react";

interface ChatComposerProps {
  onSend: (message: string, file: File | null) => boolean | Promise<boolean>;
}

// Clear input and attachment only after onSend succeeds.
const ChatComposer = ({ onSend }: ChatComposerProps) => {
  const [newMessage, setNewMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target as Node)
      ) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const canSend = newMessage.trim() !== "" || Boolean(selectedFile);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSend) return;
    const ok = await onSend(newMessage, selectedFile);
    if (ok) {
      setNewMessage("");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <footer className="relative flex flex-col gap-1 border-t border-vgsgray/40 bg-vgswhite p-2">
      {showEmojiPicker && (
        <motion.div
          ref={emojiPickerRef}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="absolute bottom-16 left-0 z-50 shadow-2xl"
        >
          <Suspense
            fallback={
              <div className="h-87.5 w-75 max-w-full overflow-hidden rounded-lg border border-vgsgray/30 bg-vgswhite p-3">
                <SkeletonGroup>
                  <Skeleton className="h-10 w-full rounded-lg" />
                  <div className="mt-4 grid grid-cols-7 gap-3">
                    {Array.from({ length: 49 }, (_, i) => (
                      <Skeleton key={i} className="aspect-square rounded-full" />
                    ))}
                  </div>
                </SkeletonGroup>
              </div>
            }
          >
            <EmojiPicker
              onEmojiClick={(data) => setNewMessage((prev) => prev + data.emoji)}
              autoFocusSearch={false}
              emojiStyle={"native" as EmojiStyle}
              lazyLoadEmojis={true}
              skinTonesDisabled={true}
              theme={"light" as Theme}
              width="100%"
              height={350}
              searchPlaceholder="Search emoji"
              previewConfig={{ showPreview: false }}
              categories={[
                { name: "Favorites", category: "suggested" as Categories },
                { name: "Faces", category: "smileys_people" as Categories },
                { name: "Symbols", category: "symbols" as Categories },
              ]}
            />
          </Suspense>
        </motion.div>
      )}

      <AnimatePresence>
        {selectedFile && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: 10 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: 10 }}
            className="overflow-hidden"
          >
            <div className="mb-1 flex items-center rounded-lg border border-vgsgray/30 bg-vgsgray/10 px-2 py-1">
              <Badge size="sm" variant="gray" icon={faPaperclip} className="mr-auto">
                {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)}MB)
              </Badge>
              <Button
                onClick={() => setSelectedFile(null)}
                variant="transparent"
                icon={faTimes}
                className="text-xs"
                aria-label="Remove attachment"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          type="file"
          ref={fileInputRef}
          className="hidden"
          fullWidth={false}
          onChange={(e) =>
            setSelectedFile((e.target as HTMLInputElement).files?.[0] ?? null)
          }
        />
        <Button
          icon={faPaperclip}
          variant="gray"
          animation="shrink"
          onClick={() => fileInputRef.current?.click()}
          className="text-xs"
          aria-label="Attach a file"
        />
        <div className="relative flex-1">
          <Input
            placeholder="Type a message"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="text-sm"
            icon={faFaceSmile}
            iconPosition="left"
            onIconClick={(e) => {
              e.preventDefault();
              setShowEmojiPicker((v) => !v);
            }}
          />
        </div>
        <Button
          type="submit"
          variant="blue"
          animation="shrink"
          icon={faPaperPlane}
          disabled={!canSend}
          className="text-xs"
          aria-label="Send message"
        />
      </form>
    </footer>
  );
};

export default ChatComposer;
