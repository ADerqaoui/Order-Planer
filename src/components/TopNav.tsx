interface TopNavProps {
  activeTab: "planner" | "harness" | "history";
  onTabChange: (tab: "planner" | "harness" | "history") => void;
}

export function TopNav({ activeTab, onTabChange }: TopNavProps) {
  return (
    <nav className="topNav" aria-label="Main navigation">
      <button className={activeTab === "planner" ? "active" : ""} onClick={() => onTabChange("planner")}>
        Planner
      </button>
      <button className={activeTab === "harness" ? "active" : ""} onClick={() => onTabChange("harness")}>
        Harness Builder
      </button>
      <button className={activeTab === "history" ? "active" : ""} onClick={() => onTabChange("history")}>
        History
      </button>
    </nav>
  );
}
