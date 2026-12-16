// src/components/admin/ChatSkeleton.tsx
import Skeleton, { SkeletonGroup, SkeletonText } from "../common/Skeleton";

export const ContactsSkeleton = ({ instant }: { instant?: boolean }) => (
  <SkeletonGroup instant={instant}>
    {Array.from({ length: 8 }, (_, i) => (
      <div key={i} className="flex items-center gap-3 px-3 py-2.5">
        <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1">
          <SkeletonText className="h-5 w-2/3" />
          <SkeletonText className="h-4 w-full" />
        </div>
      </div>
    ))}
  </SkeletonGroup>
);

const BUBBLES = [
  "w-1/2",
  "ml-auto w-2/5",
  "w-3/5",
  "w-1/3",
  "ml-auto w-1/2",
];

export const MessagesSkeleton = () => (
  <SkeletonGroup className="space-y-3">
    {BUBBLES.map((bubble, i) => (
      <Skeleton key={i} className={`h-13 rounded-2xl! ${bubble}`} />
    ))}
  </SkeletonGroup>
);

// Same frame as ChatPanel, shown while the module's code downloads.
const ChatSkeleton = () => (
  <div className="flex h-[calc(100vh-300px)] min-h-125 w-full overflow-hidden rounded-xl border border-vgsgray/30 bg-vgswhite shadow-lg">
    <div className="w-full shrink-0 border-r border-vgsgray/20 bg-vgsgray/5 sm:w-1/3">
      <div className="border-b border-vgsgray/20 px-4 py-3">
        <SkeletonGroup>
          <SkeletonText className="h-5 w-16" />
        </SkeletonGroup>
      </div>
      <ContactsSkeleton />
    </div>
  </div>
);

export default ChatSkeleton;
