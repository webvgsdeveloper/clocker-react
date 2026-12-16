// src/components/admin/UserForm.tsx
import {
  useState,
  useEffect,
  useCallback,
  useId,
  memo,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import Button from "../common/Button";
import Input from "../common/Input";
import Pin from "../common/Pin";
import { SkeletonGroup, SkeletonText } from "../common/Skeleton";
import api from "../../services/api";
import { formatPermissionName } from "../../utils/formatters";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import {
  faIdBadge,
  faIdCard,
  faCircleUser,
  faAngleLeft,
  faArrowsRotate,
  faUserPlus,
  faShieldHalved,
  faUserEdit,
} from "@fortawesome/free-solid-svg-icons";
import Badge from "../common/Badge";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { AdminUser, Permission, Id } from "../../types";

export interface UserFormData {
  cedula: string;
  nombre: string;
  rol: string;
  is_active: boolean;
  permissions_ids: Id[];
  user_id?: Id;
}

type FormErrors = Record<string, string | undefined>;

interface SubmitResult {
  success: boolean;
  error?: string;
}

interface UserFormFieldsProps {
  formData: UserFormData;
  onFieldChange: (field: string, value: string | boolean) => void;
  isEditMode: boolean;
  activeGroupName?: string;
  errors?: FormErrors;
}

const UserFormFields = memo(
  ({
    formData,
    onFieldChange,
    isEditMode,
    activeGroupName,
    errors,
  }: UserFormFieldsProps) => {
    return (
      <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          required
          type="text"
          label="Identification (ID)"
          icon={faIdCard}
          value={formData.cedula}
          onChange={(e) => onFieldChange("cedula", e.target.value)}
          placeholder="Enter ID number"
          error={errors?.cedula}
        />
        <Input
          required
          type="text"
          label="Name"
          icon={faIdBadge}
          value={formData.nombre}
          onChange={(e) => onFieldChange("nombre", e.target.value)}
          placeholder="Enter a name"
          error={errors?.nombre}
        />
        <div className="space-y-1">
          <Input
            type="select"
            label={`Role in ${activeGroupName || "Workgroup"}`}
            icon={faCircleUser}
            value={formData.rol}
            onChange={(e) => onFieldChange("rol", e.target.value)}
          >
            <option value="user">Standard User</option>
            <option value="administrator">Group Administrator</option>
          </Input>
          {formData.rol === "administrator" && (
            <p className="mt-1 text-xs text-vgsdarkblue/80">
              Group admins automatically receive all permissions for this group.
            </p>
          )}
        </div>

        <div className="flex items-end pb-2 mt-6.5">
          {isEditMode && (
            <label
              htmlFor="is_active"
              className="flex gap-2 px-3 py-2.5 bg-vgsgray/10 rounded-lg border border-dotted border-vgsgray w-full cursor-pointer hover:bg-vgsgray/20 transition-colors"
            >
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => onFieldChange("is_active", e.target.checked)}
                className="w-4 h-4 accent-vgsred rounded cursor-pointer"
              />
              <span className="text-sm font-medium text-vgsblack">
                User Account Active
              </span>
            </label>
          )}
        </div>
      </fieldset>
    );
  },
);

UserFormFields.displayName = "UserFormFields";

interface UserPermissionsSelectorProps {
  allPermissions: Permission[];
  selectedPermissions: Id[];
  loading: boolean;
  onToggle: (permId: Id) => void;
}

const UserPermissionsSelector = memo(
  ({
    allPermissions,
    selectedPermissions,
    loading,
    onToggle,
  }: UserPermissionsSelectorProps) => {
    return (
      <section className="border-t pt-4 border-vgsgray">
        <header className="flex items-center gap-2 mb-3">
          <Badge variant="red" icon={faShieldHalved} size="md">
            Workgroup Permissions
          </Badge>
        </header>

        {loading ? (
          <SkeletonGroup className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="rounded-lg border border-vgsgray/50 p-2">
                <SkeletonText className="h-4 w-24" />
                <SkeletonText className="h-3.5 w-full" />
              </div>
            ))}
          </SkeletonGroup>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {allPermissions.map((perm) => {
              const isActive = selectedPermissions.includes(perm.id);
              return (
                <label
                  key={perm.id}
                  className={`
                relative flex items-center p-2 rounded-lg border transition-colors cursor-pointer
                focus-within:ring-2 focus-within:ring-vgsdarkblue/40 focus-within:ring-offset-1
                ${isActive ? "bg-vgsred/10 border-vgsred/30 shadow-sm" : "bg-vgswhite border-vgsgray/50 hover:bg-vgsgray/20"}
              `}
                >
                  {isActive && (
                    <Pin
                      color="red"
                      size="sm"
                      position="top-right"
                      ping={true}
                    />
                  )}
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={isActive}
                    onChange={() => onToggle(perm.id)}
                  />
                  <div className="flex flex-col">
                    <span
                      className={`text-xs font-medium ${isActive ? "text-vgsred" : "text-vgsblack"}`}
                    >
                      {formatPermissionName(perm.name)}
                    </span>
                    <span className="text-[11px] text-vgsblack/70 leading-tight">
                      {perm.description}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </section>
    );
  },
);

UserPermissionsSelector.displayName = "UserPermissionsSelector";

interface UserFormProps {
  onSubmit: (data: UserFormData) => Promise<SubmitResult>;
  onClose: () => void;
  initialData?: AdminUser | null;
  isOpen?: boolean;
}

const UserForm = ({ onSubmit, onClose, initialData, isOpen = true }: UserFormProps) => {
  const { token, can, activeGroup } = useAuth();
  const { addNotification } = useNotification();
  const dragControls = useDragControls();
  const headingId = useId();
  const [formData, setFormData] = useState<UserFormData>({
    cedula: "",
    nombre: "",
    rol: "user",
    is_active: true,
    permissions_ids: [],
  });
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [loadingPerms, setLoadingPerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const handleFieldChange = useCallback(
    (field: string, value: string | boolean) => {
      setFormData((prev) => ({ ...prev, [field]: value }) as UserFormData);
      setErrors((prev) =>
        prev[field] ? { ...prev, [field]: undefined } : prev,
      );
    },
    [],
  );

  const handlePermissionToggle = useCallback((permId: Id) => {
    setFormData((prev) => {
      const isSelected = prev.permissions_ids.includes(permId);
      const newList = isSelected
        ? prev.permissions_ids.filter((id) => id !== permId)
        : [...prev.permissions_ids, permId];
      return { ...prev, permissions_ids: newList };
    });
  }, []);

  // Required-field check; the backend remains the source of truth for the rest.
  const validate = () => {
    const next: FormErrors = {};
    if (!formData.cedula.trim()) next.cedula = "Identification is required";
    if (!formData.nombre.trim()) next.nombre = "Name is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      const res = await onSubmit(formData);
      if (res.success) {
        addNotification(
          "Success",
          "User and group permissions saved!",
          "success",
        );
        onClose();
      } else {
        addNotification("Error", res.error ?? "", "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (can("Manage Permissions")) {
      setLoadingPerms(true);
      api
        .getAllPermissions(token)
        .then((res) => {
          setAllPermissions(res.permissions || []);
        })
        .catch((err) => {
          console.error("Error loading permissions:", err);
        })
        .finally(() => {
          setLoadingPerms(false);
        });
    }
  }, [token, can]);

  useEffect(() => {
    if (initialData) {
      setFormData((prev) => ({
        ...prev,
        cedula: initialData.cedula || "",
        nombre: initialData.nombre || "",
        rol: initialData.rol || "user",
        user_id: initialData.user_id,
        is_active: initialData.is_active ?? true,
      }));
      if (can("Manage Permissions") && initialData.user_id) {
        api
          .getUserPermissions(token, initialData.user_id)
          .then((res) => {
            setFormData((prev) => ({
              ...prev,
              permissions_ids: (res.permissions || []).map((p) => p.id),
            }));
          })
          .catch((err) => {
            console.error("Error loading user permissions:", err);
          });
      }
    }
  }, [initialData, token, can]);

  // Close on Escape, unless a save is in flight.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, submitting, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="user-form-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-100 flex items-center justify-center p-4 sm:p-6 pointer-events-none"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-vgsblack/60 backdrop-blur-sm pointer-events-auto"
            onClick={submitting ? undefined : onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            drag
            dragListener={false}
            dragControls={dragControls}
            dragMomentum={false}
            dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
            dragElastic={0.1}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`
                relative bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden
                pointer-events-auto border-t-4 ${initialData ? "border-vgsdarkblue" : "border-vgsred"}
                flex flex-col max-h-[90vh]
              `}
          >
            {/* Only the header initiates the drag, so inputs stay fully usable. */}
            <header
              onPointerDown={(e: ReactPointerEvent) => dragControls.start(e)}
              className="cursor-grab active:cursor-grabbing select-none p-6 bg-vgswhite flex items-center gap-4"
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-vgswhite ${initialData ? "bg-vgsdarkblue " : "bg-vgsred"}`}
              >
                <FontAwesomeIcon
                  icon={initialData ? faUserEdit : faUserPlus}
                  className="text-xl"
                />
              </div>
              <div>
                <h3
                  id={headingId}
                  className="text-lg font-semibold text-vgsblack leading-none"
                >
                  {initialData ? "Edit member" : "Register member"}
                </h3>
                <p className="mt-1 text-xs text-vgsgray">
                  Workspace: {activeGroup?.name}
                </p>
              </div>
            </header>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col overflow-hidden"
            >
              <main className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
                <UserFormFields
                  formData={formData}
                  onFieldChange={handleFieldChange}
                  isEditMode={!!initialData}
                  activeGroupName={activeGroup?.name}
                  errors={errors}
                />

                {can("Manage Permissions") &&
                  formData.rol !== "administrator" && (
                    <UserPermissionsSelector
                      allPermissions={allPermissions}
                      selectedPermissions={formData.permissions_ids}
                      loading={loadingPerms}
                      onToggle={handlePermissionToggle}
                    />
                  )}
              </main>

              <footer className="p-6 bg-gray-50 border-t flex flex-row-reverse gap-3">
                <Button
                  type="submit"
                  variant={initialData ? "blue" : "red"}
                  animation="shrink"
                  disabled={submitting}
                  icon={initialData ? faArrowsRotate : faUserPlus}
                  iconClassName={submitting ? "animate-spin" : ""}
                  className="px-8"
                >
                  {submitting
                    ? "Saving"
                    : initialData
                      ? "Update member"
                      : "Create member"}
                </Button>
                <Button
                  type="button"
                  variant="gray"
                  animation="shrink"
                  onClick={onClose}
                  disabled={submitting}
                  icon={faAngleLeft}
                  className="px-6"
                >
                  Cancel
                </Button>
              </footer>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UserForm;
