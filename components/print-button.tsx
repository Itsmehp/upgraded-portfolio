"use client";

export const PrintButton = () => (
  <button type="button" className="button quiet no-print" onClick={() => window.print()}>
    Print as a CV
  </button>
);
