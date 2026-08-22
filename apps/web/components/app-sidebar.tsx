'use client';

import {
  Building2,
  FileText,
  Hash,
  LayoutDashboard,
  Layers,
  LayoutGrid,
  Link2,
  Lock,
  ShoppingCart,
  StickyNote,
  Tag,
  Users,
  Bike,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';

const groups = [
  {
    label: 'Overview',
    items: [{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'CRM',
    items: [
      { href: '/accounts', label: 'Accounts', icon: Building2 },
      { href: '/contacts', label: 'Contacts', icon: Users },
    ],
  },
  {
    label: 'Product',
    items: [
      { href: '/catalogue', label: 'Catalogue', icon: LayoutGrid },
      { href: '/frames', label: 'Bike frames', icon: Bike },
      { href: '/wheelsets', label: 'Wheelsets', icon: Link2 },
      { href: '/groupsets', label: 'Groupsets', icon: Lock },
      { href: '/bikes', label: 'Bikes', icon: Bike },
      { href: '/bike-assets', label: 'Assets', icon: Hash },
      { href: '/assortments', label: 'Assortments', icon: Layers },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { href: '/price-books', label: 'Price books', icon: Tag },
      { href: '/contracts', label: 'Contracts', icon: FileText },
      { href: '/orders', label: 'Orders', icon: ShoppingCart },
    ],
  },
  {
    label: 'Internal',
    items: [{ href: '/notes', label: 'Notes', icon: StickyNote }],
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="px-4 py-5">
        <span className="font-heading text-lg tracking-wide uppercase">Maison B2B</span>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={pathname === item.href}>
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
