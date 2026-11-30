import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { MemberPaymentReceiptsTable } from "../MemberPaymentReceiptsTable.jsx";

const samplePayments = [
  {
    paymentId: 101,
    planName: "Strength Quarterly Pass",
    paymentMethod: "UPI",
    transactionReference: "TXN_GYM_101",
    amount: 4999,
    currency: "INR",
    paymentStatus: "COMPLETED",
    paymentDate: "2026-11-20T10:15:00.000Z",
  },
  {
    paymentId: 102,
    planName: "Conditioning 30 Day",
    paymentMethod: "CARD",
    transactionReference: "TXN_GYM_102",
    amount: 2499,
    currency: "INR",
    paymentStatus: "COMPLETED",
    paymentDate: "2026-10-20T10:15:00.000Z",
  },
];

describe("MemberPaymentReceiptsTable Component", () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  const mockViewport = (isDesktop) => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query.includes("768px") ? isDesktop : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  };

  it("defaults to card view on mobile (< 768px) and lets user switch to table view", () => {
    mockViewport(false);
    render(<MemberPaymentReceiptsTable payments={samplePayments} />);

    const cardToggle = screen.getByRole("button", { name: /cards/i });
    const tableToggle = screen.getByRole("button", { name: /table/i });

    expect(cardToggle).toHaveAttribute("aria-pressed", "true");
    expect(tableToggle).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByTestId("receipts-card-grid")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.getByText("Strength Quarterly Pass")).toBeInTheDocument();
    expect(screen.getByText("TXN_GYM_101")).toBeInTheDocument();

    // Switch to Table view
    fireEvent.click(tableToggle);
    expect(tableToggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.queryByTestId("receipts-card-grid")).not.toBeInTheDocument();
  });

  it("defaults to table view on laptop/desktop (>= 768px) and lets user switch to card view", () => {
    mockViewport(true);
    render(<MemberPaymentReceiptsTable payments={samplePayments} />);

    const cardToggle = screen.getByRole("button", { name: /cards/i });
    const tableToggle = screen.getByRole("button", { name: /table/i });

    expect(tableToggle).toHaveAttribute("aria-pressed", "true");
    expect(cardToggle).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("table")).toBeInTheDocument();

    // Switch to Card view on desktop
    fireEvent.click(cardToggle);
    expect(cardToggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("receipts-card-grid")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("renders empty state without view switcher when payments array is empty", () => {
    mockViewport(false);
    render(<MemberPaymentReceiptsTable payments={[]} />);

    expect(screen.getByText("No Payment Receipts")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: /receipt layout view/i })).not.toBeInTheDocument();
  });
});
