import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskFilters, type FilterValue } from "@/components/task-filters";

describe("TaskFilters", () => {
  let onChange: ReturnType<typeof vi.fn<(filter: FilterValue) => void>>;

  beforeEach(() => {
    onChange = vi.fn<(filter: FilterValue) => void>();
  });

  it("renders all three filter buttons", () => {
    render(<TaskFilters current="all" onChange={onChange} />);

    expect(screen.getByRole("button", { name: "All" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Active" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Completed" })
    ).toBeInTheDocument();
  });

  it("marks the current filter button as pressed", () => {
    render(<TaskFilters current="all" onChange={onChange} />);

    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("button", { name: "Active" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
    expect(screen.getByRole("button", { name: "Completed" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("marks Active as pressed when current is active", () => {
    render(<TaskFilters current="active" onChange={onChange} />);

    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
    expect(screen.getByRole("button", { name: "Active" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("button", { name: "Completed" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("marks Completed as pressed when current is completed", () => {
    render(<TaskFilters current="completed" onChange={onChange} />);

    expect(screen.getByRole("button", { name: "Completed" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });

  it('calls onChange with "active" when Active is clicked', async () => {
    const user = userEvent.setup();
    render(<TaskFilters current="all" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "Active" }));
    expect(onChange).toHaveBeenCalledWith("active");
  });

  it('calls onChange with "completed" when Completed is clicked', async () => {
    const user = userEvent.setup();
    render(<TaskFilters current="all" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "Completed" }));
    expect(onChange).toHaveBeenCalledWith("completed");
  });

  it('calls onChange with "all" when All is clicked', async () => {
    const user = userEvent.setup();
    render(<TaskFilters current="active" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "All" }));
    expect(onChange).toHaveBeenCalledWith("all");
  });

  it("renders buttons in a group with accessible label", () => {
    render(<TaskFilters current="all" onChange={onChange} />);

    expect(
      screen.getByRole("group", { name: "Filter tasks" })
    ).toBeInTheDocument();
  });
});
