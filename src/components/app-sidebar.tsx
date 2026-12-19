import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { tools } from "@/lib/tools";

export function AppSidebar() {
  const { setOpenMobile } = useSidebar();
  const path = useRouterState({ select: (state) => state.location.pathname });
  const closeOnPhone = () => setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link
          to="/"
          onClick={closeOnPhone}
          className="flex items-center gap-3 rounded-md p-2 text-sidebar-primary [--mark-ink:var(--sidebar)] group-data-[collapsible=icon]:p-0"
        >
          <BrandMark className="shrink-0" />
          <span className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="block truncate text-sm font-semibold">AI Workplace</span>
            <span className="block truncate text-xs text-sidebar-foreground/70">
              Productivity Assistant
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Overview</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={path === "/"} tooltip="Dashboard">
                  <Link to="/" onClick={closeOnPhone}>
                    <LayoutDashboard />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {tools.map((tool) => (
                <SidebarMenuItem key={tool.id}>
                  <SidebarMenuButton
                    asChild
                    isActive={path === tool.to || path.startsWith(`${tool.to}/`)}
                    tooltip={tool.title}
                  >
                    <Link to={tool.to} onClick={closeOnPhone}>
                      <tool.icon />
                      <span>{tool.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <p className="px-2 pb-1 text-xs leading-relaxed text-sidebar-foreground/60 group-data-[collapsible=icon]:hidden">
          Chats are never saved. Activity counts stay in this browser.
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
