import { clsx, type ClassValue } from "clsx";
import { PagesTailwindMerge, twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}