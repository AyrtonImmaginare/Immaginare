import Link from "next/link";
import Image from "next/image";
import logo from "../../logo.svg";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center">
      <Image
        src={logo}
        alt="Logo"
        width={192}
        height={48}
        priority
        className="h-12 w-48"
      />
    </Link>
  );
}
