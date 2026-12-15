import Image from "next/image";
import { getSoftwareTool, LOGO_CANVAS, LOGO_CANVAS_SQUARE } from "@/data/softwareTools";

interface ToolLogoProps {
  /** A `softwareTools` id. */
  id: string;
  /**
   * Shown when the id is not in `softwareTools`, or the tool has no logo yet.
   * Lets callers outside that list (the partnership cards) still render a name
   * instead of an empty slot.
   */
  name?: string;
  /** Height utility for the rendered logo, e.g. "h-7". Width follows. */
  className?: string;
  /** Rendered width hint for the image optimizer. */
  sizes?: string;
}

/**
 * A tool's brand logo. Falls back to the tool name set as a wordmark when no
 * brand asset has been supplied, so the grid never shows an invented mark.
 */
export function ToolLogo({ id, name, className = "h-7", sizes = "160px" }: ToolLogoProps) {
  const tool = getSoftwareTool(id);
  const label = tool?.name ?? name;

  if (!tool?.logo) {
    if (!label) return null;
    return (
      <span
        className={`${className} flex items-center justify-center font-bold tracking-tight text-gray-900 text-sm sm:text-base whitespace-nowrap`}
      >
        {label}
      </span>
    );
  }

  const canvas = tool.symbolOnly ? LOGO_CANVAS_SQUARE : LOGO_CANVAS;

  return (
    <Image
      src={tool.logo}
      alt={tool.name}
      width={canvas.width}
      height={canvas.height}
      sizes={sizes}
      className={`${className} w-auto object-contain`}
    />
  );
}
