import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, History, LayoutDashboard } from "lucide-react";
import { useEffect, useState } from "react";

import { Panel, PageShell } from "@/components/tool-ui";
import { Button } from "@/components/ui/button";
import { toolById, tools } from "@/lib/tools";
import { clearUsage, usageStore } from "@/lib/usage-store";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "Your workplace AI dashboard: a productivity overview and quick access to the email, meeting, planning, research and chat tools.",
      },
      { property: "og:title", content: "Dashboard — AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content:
          "A productivity overview and quick access to five AI tools for email, meetings, planning, research and chat.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const usage = usageStore.useValue();
  // The greeting depends on the visitor's clock, so it is set after the page loads.
  const [greeting, setGreeting] = useState("Welcome back");
  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");
  }, []);

  const total = tools.reduce((sum, tool) => sum + (usage.counts[tool.id] ?? 0), 0);

  return (
    <PageShell
      icon={LayoutDashboard}
      title={`${greeting}. What are we getting done today?`}
      description="Five AI tools for the everyday work around your work. Pick one below to get started."
    >
      <section aria-labelledby="overview-heading">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="overview-heading" className="text-sm font-semibold">
            Productivity overview
          </h2>
          <p className="text-xs text-muted-foreground">
            <span className="font-mono text-foreground">{total}</span> AI results in this browser
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {tools.map((tool) => (
            <Panel key={tool.id} className="p-4">
              <dt className="flex items-center gap-2 text-xs text-muted-foreground">
                <tool.icon className="size-3.5 shrink-0" />
                <span className="truncate">{tool.stat}</span>
              </dt>
              <dd className="mt-2 font-mono text-3xl font-medium tracking-tight">
                {usage.counts[tool.id] ?? 0}
              </dd>
            </Panel>
          ))}
        </dl>
      </section>

      <section aria-labelledby="tools-heading" className="mt-8">
        <h2 id="tools-heading" className="mb-3 text-sm font-semibold">
          Quick access
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {tools.map((tool) => (
            <Link
              key={tool.id}
              to={tool.to}
              className="group flex flex-col rounded-xl border bg-card p-5 shadow-card transition-colors outline-hidden hover:border-foreground/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              <div className="flex items-start justify-between">
                <div className="flex size-10 items-center justify-center rounded-lg bg-secondary text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <tool.icon className="size-5" />
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
              </div>
              <h3 className="mt-4 font-semibold">{tool.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{tool.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="recent-heading" className="mt-8">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="recent-heading" className="text-sm font-semibold">
            Recent activity
          </h2>
          {usage.recent.length > 0 ? (
            <Button variant="ghost" size="sm" onClick={clearUsage}>
              Clear
            </Button>
          ) : null}
        </div>
        <Panel>
          {usage.recent.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-10 text-center">
              <div className="flex size-12 items-center justify-center rounded-full border border-dashed text-muted-foreground">
                <History className="size-5" />
              </div>
              <p className="mt-4 text-sm font-medium">No activity yet</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Titles of what you generate appear here, in this browser only. Chats are never
                listed.
              </p>
            </div>
          ) : (
            <ul className="divide-y">
              {usage.recent.map((entry) => {
                const tool = toolById(entry.tool);
                return (
                  <li
                    key={entry.id}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3"
                  >
                    <tool.icon className="size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{entry.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{tool.title}</p>
                    </div>
                    <time className="shrink-0 font-mono text-xs text-muted-foreground">
                      {new Date(entry.at).toLocaleString(undefined, {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </section>
    </PageShell>
  );
}
