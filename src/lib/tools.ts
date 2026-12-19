import {
  CalendarClock,
  FileText,
  Mail,
  MessagesSquare,
  Search,
  type LucideIcon,
} from "lucide-react";

export type ToolId = "email" | "meeting" | "planner" | "research" | "chat";

export const tools = [
  {
    id: "email",
    title: "Email Generator",
    description: "Turn a few instructions into a polished email in the tone you pick.",
    stat: "Emails drafted",
    to: "/email",
    icon: Mail,
  },
  {
    id: "meeting",
    title: "Meeting Summarizer",
    description: "Condense long notes into decisions, action items, owners and deadlines.",
    stat: "Meetings summarised",
    to: "/meeting-notes",
    icon: FileText,
  },
  {
    id: "planner",
    title: "Task Planner",
    description: "Prioritise your tasks and get a daily or weekly schedule in time blocks.",
    stat: "Plans created",
    to: "/planner",
    icon: CalendarClock,
  },
  {
    id: "research",
    title: "Research Assistant",
    description: "Summaries, insights and recommendations, with facts kept apart from assumptions.",
    stat: "Research briefs",
    to: "/research",
    icon: Search,
  },
  {
    id: "chat",
    title: "Chatbot",
    description: "Ask workplace questions in a private conversation that is never saved.",
    stat: "Chat replies",
    to: "/chat",
    icon: MessagesSquare,
  },
] as const satisfies readonly {
  id: ToolId;
  title: string;
  description: string;
  stat: string;
  to: string;
  icon: LucideIcon;
}[];

export function toolById(id: ToolId) {
  return tools.find((tool) => tool.id === id) ?? tools[0];
}
