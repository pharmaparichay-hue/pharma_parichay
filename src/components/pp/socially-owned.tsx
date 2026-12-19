export function SociallyOwnedNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs text-muted-foreground ${className}`}>
      Pharma Parichay is a cloud system owned by{" "}
      <a
        href="https://sociallyconnect.in/"
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-brand underline underline-offset-2 hover:text-brand-deep"
      >
        https://sociallyconnect.in/
      </a>
    </p>
  );
}
