"use client";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  Briefcase,
  FileText,
  FolderOpen,
  Home,
  Menu,
  Receipt,
  Settings,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
// Si Clerk est branché :
import { UserButton } from "@clerk/nextjs";

type NavItem = {
  href: string;
  label: string;
  icon: React.ElementType;
  roles?: string[]; // optionnel : restreindre par rôle
};

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/missions", label: "Missions", icon: Briefcase },
  { href: "/applications", label: "Candidatures", icon: FileText },
  { href: "/documents", label: "Documents", icon: FolderOpen },
  { href: "/invoices", label: "Factures", icon: Receipt },
  { href: "/admin", label: "Admin", icon: Users, roles: ["ADMIN", "STAFF"] },
  { href: "/settings", label: "Paramètres", icon: Settings },
];

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted transition",
        active ? "bg-muted font-medium" : "text-muted-foreground"
      )}
    >
      <Icon className="h-4 w-4" />
      <span>{item.label}</span>
    </Link>
  );
}

function DesktopSidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:border-r">
      <div className="p-4 text-base text-white font-bold">
        <Image
          src="/logo.png"
          alt="Logo"
          width={32}
          height={32}
          className="inline-block mr-2 rounded-md"
        />
        Learni QG
      </div>
      <Separator />
      <ScrollArea className="flex-1 p-2">
        <nav className="space-y-1">
          {NAV_ITEMS.map((it) => (
            <SidebarLink
              key={it.href}
              item={it}
              active={pathname?.startsWith(it.href) ?? false}
            />
          ))}
        </nav>
      </ScrollArea>
      <div className="p-3 border-t">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}
          </span>
          {/* Clerk (optionnel) */}
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>
    </aside>
  );
}

function MobileTopbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return (
    <header className="flex items-center justify-between border-b p-3 md:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm" aria-label="Ouvrir le menu">
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-64">
          <SheetHeader className="p-4">
            <SheetTitle>Learni QG</SheetTitle>
          </SheetHeader>
          <Separator />
          <ScrollArea className="h-[calc(100vh-4rem)] p-2">
            <nav className="space-y-1">
              {NAV_ITEMS.map((it) => (
                <Link
                  key={it.href}
                  href={it.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted transition",
                    pathname?.startsWith(it.href)
                      ? "bg-muted font-medium"
                      : "text-muted-foreground"
                  )}
                >
                  <it.icon className="h-4 w-4" />
                  <span>{it.label}</span>
                </Link>
              ))}
            </nav>
          </ScrollArea>
        </SheetContent>
      </Sheet>
      <div className="font-medium">Espace formateur</div>
      {/* Clerk (optionnel) */}
      <UserButton afterSignOutUrl="/" />
    </header>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <DesktopSidebar />
      <div className="flex flex-1 flex-col">
        <MobileTopbar />
        <main className="flex-1 p-4">{children}</main>
      </div>
    </div>
  );
}
