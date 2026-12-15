// components/auth/Login.tsx
import { useState, type FormEvent } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  type Variants,
} from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faIdCard } from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../../contexts/AuthContext";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

interface TeamMember {
  name: string;
  status: string;
  time: string;
  dot: string;
}

// Sample rows for the preview, using statuses the app really has.
const TEAM: TeamMember[] = [
  {
    name: "Camila Rojas",
    status: "Online",
    time: "2h 14m",
    dot: "bg-vgsdarkblue",
  },
  {
    name: "Andrés Molina",
    status: "Meeting",
    time: "38m",
    dot: "ring-1 ring-inset ring-vgsgray",
  },
  {
    name: "Valentina Cruz",
    status: "Lunch",
    time: "22m",
    dot: "ring-1 ring-inset ring-vgsgray",
  },
  {
    name: "Mateo Herrera",
    status: "Recording",
    time: "1h 05m",
    dot: "bg-vgsred",
  },
  {
    name: "Sofía Paredes",
    status: "Break",
    time: "9m",
    dot: "ring-1 ring-inset ring-vgsgray",
  },
  {
    name: "Daniel Ortiz",
    status: "Offline",
    time: "4h 40m",
    dot: "bg-vgsgray",
  },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("");

const TeamPreview = () => (
  <div
    aria-hidden="true"
    className="rounded-2xl border border-vgsblack/8 bg-vgswhite shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
  >
    <div className="flex h-14 items-center justify-between border-b border-vgsblack/8 px-5">
      <span className="text-sm font-medium text-vgsblack">Real-Time</span>
      <span className="text-xs tabular-nums text-vgsblack/60">6 people</span>
    </div>
    <ul>
      {TEAM.map((person) => (
        <li
          key={person.name}
          className="flex h-14 items-center gap-3 border-b border-vgsblack/8 px-5 last:border-b-0"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-vgsgray/20 text-xs font-medium text-vgsblack/70">
            {initials(person.name)}
          </span>
          <span className="flex-1 text-sm text-vgsblack">{person.name}</span>
          <span className="flex w-28 items-center gap-2 text-sm text-vgsblack/70">
            <span className={`h-2 w-2 shrink-0 rounded-full ${person.dot}`} />
            {person.status}
          </span>
          <span className="w-14 text-right text-sm tabular-nums text-vgsblack/60">
            {person.time}
          </span>
        </li>
      ))}
    </ul>
  </div>
);

const Login = () => {
  const [cedula, setCedula] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!cedula.trim()) {
      setError("Please enter your ID number");
      setLoading(false);
      return;
    }

    const result = await login(cedula.trim());

    if (!result.success) {
      setError(result.error || "Error logging in");
    }

    setLoading(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="grid min-h-screen bg-vgswhite lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
      >
        <motion.main
          initial="hidden"
          animate="visible"
          variants={container}
          className="flex px-6 sm:px-12"
        >
          <div className="mx-auto flex w-full max-w-sm flex-col py-12">
            <motion.div variants={rise}>
              <img src="images/logo.svg" alt="Clocker" className="w-32" />
            </motion.div>

            <div className="flex flex-1 flex-col justify-center py-12">
              <motion.div variants={rise}>
                <h1 className="text-[28px] font-bold leading-[1.15] text-vgsred">
                  Log in
                </h1>
                <p className="mt-2 text-[15px] leading-6 text-vgsblack/70">
                  Enter your ID number to open Clocker
                </p>
              </motion.div>

              <form onSubmit={handleSubmit} className="mt-8">
                <motion.div variants={rise}>
                  <label
                    htmlFor="login-id"
                    className="mb-2 block text-sm font-medium text-vgsblack/70"
                  >
                    ID number
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faIdCard}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-vgsblack/60"
                    />
                    <input
                      id="login-id"
                      type="password"
                      value={cedula}
                      placeholder="Enter your ID number"
                      onChange={(e) => setCedula(e.target.value)}
                      disabled={loading}
                      className="block h-11 w-full rounded-lg border border-vgsgray bg-vgswhite pl-10 pr-3 text-[15px] text-vgsblack outline-none transition-colors duration-150 hover:border-vgsblack/40 focus:border-vgsdarkblue focus:ring-2 focus:ring-vgsdarkblue/15 disabled:bg-vgsgray/10 disabled:text-vgsblack/60"
                    />
                  </div>
                </motion.div>

                <AnimatePresence initial={false}>
                  {error && (
                    <motion.div
                      key="error-message"
                      role="alert"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.2, ease: EASE },
                      }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                      className="mt-4 rounded-lg border border-vgsred/30 bg-vgsred/5 px-3 py-2.5 text-sm text-vgsred"
                    >
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.div variants={rise} className="mt-6">
                  <button
                    type="submit"
                    disabled={loading}
                    className="h-11 w-full cursor-pointer rounded-lg bg-vgsdarkblue text-[15px] font-medium text-vgswhite shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-[background-color,transform] duration-150 ease-out hover:bg-vgsdarkblue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-default disabled:opacity-70 disabled:active:scale-100"
                  >
                    {loading ? "Logging in" : "Log in"}
                  </button>
                </motion.div>
              </form>
            </div>

            <motion.p variants={rise} className="text-xs text-vgsblack/60">
              © {new Date().getFullYear()} Clocker. All rights reserved to VGS.
            </motion.p>
          </div>
        </motion.main>

        <aside className="hidden items-center border-l border-vgsblack/8 bg-vgsgray/10 px-12 xl:px-16 lg:flex">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.15 }}
            className="mx-auto w-full max-w-xl"
          >
            <h2 className="text-4xl font-medium leading-[1.15] text-vgsblack">
              Manage status at work
            </h2>
            <p className="mt-4 max-w-lg text-lg leading-7 text-vgsblack/70">
              Am I online, on a break, or in a meeting?
            </p>
            <p className="max-w-lg text-lg leading-7 text-vgsblack/70">
              Clocker handles it for you.
            </p>
            <div className="mt-12">
              <TeamPreview />
            </div>
          </motion.div>
        </aside>
      </div>
    </MotionConfig>
  );
};

export default Login;
