import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

/** Store-with-awning mark cropped from the uploaded Pharma Parichay brand logo. */
export function LogoMark({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Image
      src="/images/logo-mark.webp"
      alt=""
      aria-hidden="true"
      width={120}
      height={93}
      className={cn("h-9 w-auto object-contain", light && "brightness-110", className)}
    />
  );
}

/** Transparent PharmaParichay.com brand lockup (`logo-light.webp` for dark navy surfaces, `logo.webp` for light). */
export function Logo({ className, light = false }: { className?: string; light?: boolean; showDomain?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex shrink-0 items-center", className)}
      aria-label={`${BRAND.name} home`}
    >
      <Image
        src={light ? "/images/logo-light.webp" : "/images/logo.webp"}
        alt={BRAND.name}
        width={480}
        height={80}
        priority={!light}
        className="h-9 w-auto object-contain sm:h-10"
      />
    </Link>
  );
}
