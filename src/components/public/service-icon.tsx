import {
  Box,
  Code2,
  Cpu,
  MapPin,
  Megaphone,
  Palette,
  Search,
  Server,
} from "lucide-react";
import type { PublicService } from "@/types/public";

export function ServiceIcon({
  name,
  className = "h-5 w-5",
}: {
  name: PublicService["iconName"];
  className?: string;
}) {
  switch (name) {
    case "code":
      return <Code2 aria-hidden="true" className={className} strokeWidth={2} />;
    case "cpu":
      return <Cpu aria-hidden="true" className={className} strokeWidth={2} />;
    case "search":
      return <Search aria-hidden="true" className={className} strokeWidth={2} />;
    case "map-pin":
      return <MapPin aria-hidden="true" className={className} strokeWidth={2} />;
    case "palette":
      return <Palette aria-hidden="true" className={className} strokeWidth={2} />;
    case "megaphone":
      return <Megaphone aria-hidden="true" className={className} strokeWidth={2} />;
    case "server":
      return <Server aria-hidden="true" className={className} strokeWidth={2} />;
    case "box":
      return <Box aria-hidden="true" className={className} strokeWidth={2} />;
  }
}
