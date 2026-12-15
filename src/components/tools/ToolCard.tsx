import type { ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import Card from "../common/Card";
import SectionTitle from "../common/SectionTitle";

interface ToolCardProps {
  icon: IconProp;
  iconClassName: string;
  title: string;
  description: string;
  children: ReactNode;
}

const ToolCard = ({
  icon,
  iconClassName,
  title,
  description,
  children,
}: ToolCardProps) => (
  <Card className="flex h-full flex-col">
    <header className="mb-6">
      <div className="flex items-center gap-2.5">
        <FontAwesomeIcon icon={icon} className={iconClassName} />
        <SectionTitle>{title}</SectionTitle>
      </div>
      <p className="mt-1 text-sm text-vgsblack/60">{description}</p>
    </header>
    {children}
  </Card>
);

export default ToolCard;
