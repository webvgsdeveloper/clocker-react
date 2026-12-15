// src/components/admin/NotificationsPanel.tsx
import {
  useState,
  memo,
  useCallback,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPaperPlane,
  faBell,
  faExclamationTriangle,
  faInfoCircle,
  faCheckCircle,
  faExclamationCircle,
  faComments,
  faRobot,
  faEye,
  faInbox,
} from "@fortawesome/free-solid-svg-icons";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import SectionTitle from "../common/SectionTitle";
import Input from "../common/Input";
import Toast from "../common/Toast";
import ConfirmationBox from "../common/ConfirmationBox";
import api from "../../services/api";
import { useNotification } from "../../contexts/NotificationContext";
import {
  staggerContainer,
  slideInLeft,
  slideInRight
} from "../common/animations";

const containerVariants = staggerContainer(0.1, 0.2);

interface NotificationTypeOption {
  id: string;
  label: string;
  icon: IconProp;
  color: string;
}

const NOTIFICATION_TYPES: NotificationTypeOption[] = [
  {
    id: "info",
    label: "Information",
    icon: faInfoCircle,
    color: "text-vgsgray",
  },
  {
    id: "success",
    label: "Success",
    icon: faCheckCircle,
    color: "text-vgsblack",
  },
  {
    id: "warning",
    label: "Warning",
    icon: faExclamationTriangle,
    color: "text-orange-500",
  },
  {
    id: "error",
    label: "Urgent/Error",
    icon: faExclamationCircle,
    color: "text-vgsred",
  },
  {
    id: "chat",
    label: "Chat Message",
    icon: faComments,
    color: "text-vgsdarkblue",
  },
  { id: "ai", label: "Clocker IA", icon: faRobot, color: "text-vgspurple" },
];

// Presence dot color per notification type, mirroring the toast palette.
const TYPE_DOT: Record<string, string> = {
  info: "bg-vgsgray",
  success: "bg-vgsblack",
  warning: "bg-orange-500",
  error: "bg-vgsred",
  chat: "bg-vgsdarkblue",
  ai: "bg-vgspurple",
  loading: "bg-vgsdarkblue",
};

interface TypeSelectorProps {
  selectedType: string;
  onSelect: (typeId: string) => void;
}

const TypeSelector = memo(({ selectedType, onSelect }: TypeSelectorProps) => (
  <fieldset className="space-y-4">
    <legend className="mb-4 block text-sm font-medium text-vgsblack">
      Notification type
    </legend>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" role="radiogroup">
      {NOTIFICATION_TYPES.map((t) => {
        const isSelected = selectedType === t.id;
        return (
          <Button
            key={t.id}
            variant="transparent"
            onClick={() => onSelect(t.id)}
            role="radio"
            aria-checked={isSelected}
            className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-y-2 text-center focus:outline-none focus:ring-2 focus:ring-vgsgray/20 ${
              isSelected
                ? "border-vgsgray bg-vgswhite shadow-inner"
                : "border-transparent bg-vgsgray/10 hover:bg-vgsgray/20"
            }`}
          >
            <Badge
              icon={t.icon}
              variant="none"
              size="md"
              iconSize="xl"
              className={`text-lg transition-colors ${isSelected ? t.color : "text-vgsblack/50"}`}
            >
              <span className="text-[11px] font-medium block mt-1">
                {t.label}
              </span>
            </Badge>
          </Button>
        );
      })}
    </div>
  </fieldset>
));

TypeSelector.displayName = "TypeSelector";

interface NotificationFormData {
  title: string;
  content: string;
  type: string;
}

interface NotificationsPanelProps {
  token: string | null;
}

const NotificationsPanel = ({ token }: NotificationsPanelProps) => {
  const { addNotification, showLoading, hideLoading, notifications } =
    useNotification();

  const [loading, setLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [formData, setFormData] = useState<NotificationFormData>({
    title: "",
    content: "",
    type: "info",
  });

  const handleTypeSelect = useCallback((typeId: string) => {
    setFormData((prev) => ({ ...prev, type: typeId }));
  }, []);

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.content.trim()) {
      addNotification("Clocker IA", "Please fill in all fields", "info");
      return;
    }

    setIsConfirmOpen(true);
  };

  const handleConfirmBroadcast = async () => {
    const loaderId = "global-noty";
    showLoading(
      loaderId,
      "Broadcasting",
      "Sending notification to everyone...",
    );
    setLoading(true);

    try {
      await api.sendGlobalNotification(token, formData);
      setFormData({ title: "", content: "", type: "info" });
      addNotification(
        "Clocker IA",
        "Notification broadcasted successfully!",
        "success",
      );
      setIsConfirmOpen(false);
    } catch (error) {
      console.error("Broadcast Error:", error);
      addNotification("Clocker IA", "Error: " + (error as Error).message, "error");
    } finally {
      setLoading(false);
      hideLoading(loaderId);
    }
  };

  return (
    <>
      <motion.main
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
      >
        <motion.section variants={slideInLeft}>
          <Card>
            <header className="mb-6 flex items-center gap-2.5">
              <FontAwesomeIcon icon={faBell} className="text-vgsred" />
              <SectionTitle>Global notifications</SectionTitle>
            </header>

            <form onSubmit={handleSubmit} className="space-y-5">
              <TypeSelector
                selectedType={formData.type}
                onSelect={handleTypeSelect}
              />
              <div className="space-y-4">
                <Input
                  label="Title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Ex: Maintenance Notice"
                />
                <Input
                  label="Content"
                  name="content"
                  value={formData.content}
                  onChange={handleInputChange}
                  placeholder="What do you want to tell everyone?"
                />
              </div>
              <Button
                type="submit"
                variant="red"
                animation="shrink"
                icon={faPaperPlane}
                className="w-full py-3"
                disabled={loading}
              >
                {loading ? "Processing..." : "Notify Everyone"}
              </Button>
            </form>
          </Card>
        </motion.section>

        <motion.aside
          variants={slideInRight}
          className="flex flex-col gap-4"
        >
          <header className="flex items-center gap-2.5">
            <FontAwesomeIcon icon={faEye} className="text-vgsgray" />
            <SectionTitle>Live preview</SectionTitle>
          </header>

          <article className="flex min-h-87.5 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-vgsgray/40 bg-vgsgray/10 p-8">
            <div className="w-full flex justify-center">
              {!formData.title && !formData.content ? (
                <p className="text-vgsgray text-sm">
                  Your notification preview appears here
                </p>
              ) : (
                <Toast
                  id="preview"
                  title={formData.title || "No Title"}
                  message={formData.content || "No message content yet..."}
                  type={formData.type}
                  isPreview={true}
                />
              )}
            </div>
          </article>

          <header className="flex items-center gap-2.5">
            <FontAwesomeIcon icon={faInbox} className="text-vgsgray" />
            <SectionTitle>Recent notifications</SectionTitle>
          </header>

          <div className="max-h-72 divide-y divide-vgsgray/20 overflow-y-auto rounded-xl border border-vgsgray/30 bg-vgswhite shadow-xs">
            {notifications.length === 0 ? (
              <p className="p-6 text-center text-sm text-vgsgray">
                No notifications yet
              </p>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className="flex items-start gap-3 p-3">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      TYPE_DOT[n.type] || TYPE_DOT.info
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-vgsblack">
                      {n.title}
                    </p>
                    <p className="line-clamp-2 text-xs text-vgsgray">
                      {n.message}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] text-vgsgray tabular-nums">
                    {new Date(n.date).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.aside>
      </motion.main>

      {/* Confirmation */}
      <ConfirmationBox
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmBroadcast}
        loading={loading}
        title="Send Global Notification"
        description="This action cannot be undone."
        confirmText="Yes, Broadcast Now"
        cancelText="Cancel"
        variant="rec"
        icon={faBell}
        confirmIcon={faPaperPlane}
      />
    </>
  );
};

export default NotificationsPanel;
