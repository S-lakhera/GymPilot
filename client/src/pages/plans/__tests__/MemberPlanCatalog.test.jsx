import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { MemberPlanCatalog } from "../MemberPlanCatalog.jsx";
import { planApi } from "../../../api/planApi.js";
import { categoryApi } from "../../../api/categoryApi.js";
import { subscriptionApi } from "../../../api/subscriptionApi.js";

vi.mock("../../../api/planApi.js", () => ({
  planApi: {
    listPlans: vi.fn(),
  },
}));

vi.mock("../../../api/categoryApi.js", () => ({
  categoryApi: {
    listCategories: vi.fn(),
  },
}));

vi.mock("../../../api/subscriptionApi.js", () => ({
  subscriptionApi: {
    listSubscriptions: vi.fn(),
  },
}));

describe("MemberPlanCatalog Page", () => {
  const mockCategories = [
    { id: 1, name: "Strength Training" },
    { id: 2, name: "Cardio & HIIT" },
    { id: 3, name: "CrossFit & Functional" },
  ];

  // Matches live planService camelCase payload
  const mockPlans = [
    {
      id: 101,
      categoryId: 1,
      categoryName: "Strength Training",
      name: "Strength Monthly",
      durationDays: 30,
      price: 999,
      description: "Free weights and machines.",
    },
    {
      id: 102,
      categoryId: 2,
      categoryName: "Cardio & HIIT",
      name: "Cardio Quarterly",
      durationDays: 90,
      price: 2199,
      description: "High-intensity conditioning zone.",
    },
    {
      id: 103,
      categoryId: 3,
      categoryName: "CrossFit & Functional",
      name: "CrossFit Annual",
      durationDays: 365,
      price: 8999,
      description: "Full functional rig and coaching floor.",
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    planApi.listPlans.mockResolvedValue(mockPlans);
    categoryApi.listCategories.mockResolvedValue(mockCategories);
    subscriptionApi.listSubscriptions.mockResolvedValue({
      subscriptions: [{ id: 1, category_id: 1, status: "active" }],
    });
  });

  it("filters plans accurately when clicking category chips and restores all plans on All Categories", async () => {
    render(
      <BrowserRouter>
        <MemberPlanCatalog />
      </BrowserRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Strength Monthly")).toBeInTheDocument();
    });

    expect(screen.getByText("Cardio Quarterly")).toBeInTheDocument();
    expect(screen.getByText("CrossFit Annual")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /← My Passes/i })).toBeInTheDocument();

    // Select Cardio & HIIT chip
    fireEvent.click(screen.getByRole("button", { name: "Cardio & HIIT" }));

    expect(screen.queryByText("Strength Monthly")).not.toBeInTheDocument();
    expect(screen.getByText("Cardio Quarterly")).toBeInTheDocument();
    expect(screen.queryByText("CrossFit Annual")).not.toBeInTheDocument();

    // Select CrossFit & Functional chip
    fireEvent.click(
      screen.getByRole("button", { name: "CrossFit & Functional" }),
    );
    expect(screen.getByText("CrossFit Annual")).toBeInTheDocument();
    expect(screen.queryByText("Cardio Quarterly")).not.toBeInTheDocument();

    // Restore All Categories
    fireEvent.click(screen.getByRole("button", { name: /All Categories/i }));
    expect(screen.getByText("Strength Monthly")).toBeInTheDocument();
    expect(screen.getByText("Cardio Quarterly")).toBeInTheDocument();
    expect(screen.getByText("CrossFit Annual")).toBeInTheDocument();
  });
});
