"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODULES, moduleForPath } from "@/lib/routes";

export function MainNav() {
  const current = moduleForPath(usePathname());
  return (
    <nav aria-label="Módulos da plataforma">
      {MODULES.map((module, index) => (
        <Link
          key={module.id}
          href={module.path}
          aria-current={current === module.id ? "page" : undefined}
        >
          {`${index + 1}. ${module.label}`}
          <span>{module.path}</span>
        </Link>
      ))}
    </nav>
  );
}
