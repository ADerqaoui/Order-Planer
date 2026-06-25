import type { ReactNode } from "react";
import { TopNav } from "./TopNav";

interface AppShellProps {
  activeTab: "planner" | "harness" | "history";
  onTabChange: (tab: "planner" | "harness" | "history") => void;
  children: ReactNode;
}

export function AppShell({ activeTab, onTabChange, children }: AppShellProps) {
  return (
    <div className="appShell">
      <header className="heroBar">
        <img
          className="heroPhoto"
          src="/brand-hero.webp"
          alt=""
          onError={(event) => {
            event.currentTarget.hidden = true;
          }}
        />
        <div className="heroCopy">
          <div className="brandMark" aria-label="Volvo AB brand mark">
            <img
              src="/volvo-logo.png"
              alt="Volvo AB"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
            <span>VOLVO AB</span>
          </div>
          <div>
            <p className="eyebrow">Internal rig-lab ordering</p>
            <h1>Rosenberg Parts Planner</h1>
          </div>
        </div>
        <TopNav activeTab={activeTab} onTabChange={onTabChange} />
      </header>
      {children}
    </div>
  );
}
