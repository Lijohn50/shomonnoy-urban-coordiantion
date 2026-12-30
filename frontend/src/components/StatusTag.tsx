"use client";

import React from "react";

interface StatusTagProps {
  label: string;
  tone?: "forest" | "lime" | "crimson" | "sand" | "ochre";
}

const TONE_MAP = {
  forest: "text-[#faf4df] border-[#1d4a36] bg-[#255d44]",
  lime: "text-[#1d4a36] border-[#1d4a36] bg-[#b3f426]",
  crimson: "text-[#ffffff] border-[#972828] bg-[#972828]",
  sand: "text-[#1d4a36] border-[#255d44] bg-[#f5eed6]",
  ochre: "text-[#ffffff] border-[#c4451f] bg-[#e4572c]",
};

/** Sharp, flat, high-contrast rectangular status tag — strictly no rounded pills. */
export default function StatusTag({ label, tone = "sand" }: StatusTagProps) {
  return (
    <span
      className={`inline-block px-2 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider border ${TONE_MAP[tone]}`}
    >
      {label}
    </span>
  );
}
