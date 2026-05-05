import {
  LayoutDashboard, Server, Play, TowerControl, ShieldAlert, Library,
  Network, Users, Bot, Waypoints, SearchCode, Shield, Database, Wrench,
  Blocks, Plug, ServerCog, Cpu, Globe, Key, Settings
} from "lucide-react";

export const navigation = [
  { section: "Operate", items: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/stable", label: "Stable 3.6", icon: Server },
    { href: "/runs", label: "Runs", icon: Play },
    { href: "/tower", label: "Chief Tower", icon: TowerControl },
    { href: "/hitl", label: "HITL Blocks", icon: ShieldAlert },
    { href: "/artifacts", label: "Artifacts", icon: Library },
  ]},
  { section: "Design", items: [
    { href: "/flows", label: "Flow Builder", icon: Network },
    { href: "/teams", label: "Teams", icon: Users },
    { href: "/agents", label: "Agents", icon: Bot },
    { href: "/protocols", label: "Protocols", icon: Waypoints },
  ]},
  { section: "Govern", items: [
    { href: "/blueprint", label: "Blueprint", icon: SearchCode },
    { href: "/audit", label: "Audit", icon: Shield },
    { href: "/memory", label: "Memory Console", icon: Database },
    { href: "/skills", label: "Skills", icon: Wrench },
  ]},
  { section: "Extensions", items: [
    { href: "/templates", label: "Templates", icon: Blocks },
    { href: "/toolbox", label: "Toolbox", icon: Plug },
    { href: "/mcp", label: "MCP Bridge", icon: ServerCog },
    { href: "/sandbox", label: "Sandbox", icon: Cpu },
    { href: "/providers", label: "Providers", icon: Globe },
    { href: "/agent-action", label: "Agent Actionability", icon: Key },
  ]},
  { section: "System", items: [{ href: "/settings", label: "Settings", icon: Settings }]},
];
