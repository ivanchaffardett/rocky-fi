import {
  Home,
  Car,
  ShoppingCart,
  Utensils,
  Pill,
  Smartphone,
  Clapperboard,
  Plane,
  Shirt,
  Lightbulb,
  PawPrint,
  GraduationCap,
  Dumbbell,
  Coffee,
  Bus,
  Gift,
  Wifi,
  Banknote,
  Baby,
  Music,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const CATEGORY_ICONS: { name: string; Icon: LucideIcon }[] = [
  { name: "Home", Icon: Home },
  { name: "Car", Icon: Car },
  { name: "ShoppingCart", Icon: ShoppingCart },
  { name: "Utensils", Icon: Utensils },
  { name: "Pill", Icon: Pill },
  { name: "Smartphone", Icon: Smartphone },
  { name: "Clapperboard", Icon: Clapperboard },
  { name: "Plane", Icon: Plane },
  { name: "Shirt", Icon: Shirt },
  { name: "Lightbulb", Icon: Lightbulb },
  { name: "PawPrint", Icon: PawPrint },
  { name: "GraduationCap", Icon: GraduationCap },
  { name: "Dumbbell", Icon: Dumbbell },
  { name: "Coffee", Icon: Coffee },
  { name: "Bus", Icon: Bus },
  { name: "Gift", Icon: Gift },
  { name: "Wifi", Icon: Wifi },
  { name: "Banknote", Icon: Banknote },
  { name: "Baby", Icon: Baby },
  { name: "Music", Icon: Music },
];

const ICON_MAP = new Map(CATEGORY_ICONS.map(({ name, Icon }) => [name, Icon]));

/** Renders a category icon by its stored name string. Falls back to a colored dot. */
export function CategoryIcon({
  name,
  size = 16,
  color,
  className = "",
}: {
  name?: string;
  size?: number;
  color?: string;
  className?: string;
}) {
  if (!name) return null;

  const Icon = ICON_MAP.get(name);
  if (!Icon) return null;

  return <Icon size={size} color={color} className={className} />;
}
