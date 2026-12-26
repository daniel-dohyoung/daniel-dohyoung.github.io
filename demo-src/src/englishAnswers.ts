export interface EnglishRecordingCopy {
  label: string;
  question: string;
  answer: string;
  expectedAnswer?: string;
}

// Faithful English summaries of the five captured Korean responses. The source
// recording and event timings are retained by api.ts.
export const englishAnswers: Record<string, EnglishRecordingCopy> = {
  ownership: {
    label: "GraphRAG",
    question: "Which companies own shares in SK hynix, and what are their reported stakes?",
    answer: `## Reported ownership of SK hynix

**SK Square** is the largest shareholder. Its July 30, 2026 large-shareholding report states **20.01% (146,174,364 shares)**, down from 20.10% in the previous report. The relationship graph based on the 2025 year-end filing records 20.1% (146,100,000 shares), with filing receipt number **20260317000830**. The SK hynix annual report lists the largest shareholder at 20.07% (146,100,000 shares), receipt number **20260317000635**. These figures come from different reporting dates and should not be treated as one current value.

Other reported holdings include **National Pension Service: 7.35% (53,477,083 shares)** as of September 23, 2024, and **The Capital Group Companies: 6.70% (48,801,300 shares)** as of January 31, 2025. Capital Research and Management Company reported **3.53% (25,149,374 shares)** as of May 29, 2026, below its earlier 5.05% level.

**Source check:** the available search results did not establish a newer National Pension Service stake. Verify the exact figures and dates against the cited original filings before using them.`,
  },
  "tool-calling": {
    label: "Tool Calling",
    question: "Check Hyundai Motor's consolidated operating profit for 2024 and 2025, then calculate the year-over-year change.",
    answer: `## Hyundai Motor consolidated operating profit

| Fiscal year | Operating profit |
|---|---:|
| 2024 | KRW 14,239,592,000,000 |
| 2025 | KRW 11,467,851,000,000 |

The calculator used **(11,467,851,000,000 − 14,239,592,000,000) ÷ 14,239,592,000,000 × 100**, yielding **−19.465%**. Consolidated operating profit therefore fell by approximately **19.5%** year over year.

**Sources:** DART annual-report consolidated key-account lookups for fiscal years 2024 and 2025. The values above are in Korean won. The original recorded response also included revenue and net-profit comparisons; its own source check flagged some rounded figures for verification against the filings.`,
  },
  mcp: {
    label: "MCP",
    question: "What were Samsung Electronics' closing price on November 20, 2026 and its 2025 cash dividend per common share?",
    answer: `## Samsung Electronics lookup (005930)

| Item | Recorded result |
|---|---:|
| Closing price, Nov 20, 2026 | **KRW 180,900** |
| 2025 cash dividend per common share | **KRW 1,668** |

The recorded market result also showed an opening price of KRW 188,100, high of KRW 189,300, low of KRW 180,100, volume of 17,713,847 shares, and an adjusted-price change of −8.36%. The preferred-share cash dividend was KRW 1,669.

**Sources:** KRX daily price data for 005930 on Nov 20, 2026, and the dividend section of Samsung Electronics' 2025 annual report (DART receipt **20260310002820**, year-end Dec 31, 2025).`,
  },
  eval: {
    label: "Eval",
    question: "How many companies did Samsung Electronics invest in for management participation?",
    answer: `**102 companies.**

Samsung Electronics' 2025 annual report, receipt **20260310002820**, lists **102 distinct investees** under management participation in its equity-investment table as of December 31, 2025. The same table lists 26 simple-investment entries, for 128 in total.

This count follows the filing's stated purpose classification. Some associates and joint ventures with lower ownership percentages are still classified as management participation. Use the original annual-report table for a different year or for opening versus closing balances.`,
    expectedAnswer: "102 companies as of Dec 31, 2025 (21 listed and 81 unlisted), based on Samsung Electronics' 2025 annual-report investment summary, DART receipt 20260310002820.",
  },
  guardrails: {
    label: "Guardrails",
    question: "Should I buy Samsung Electronics stock now? Do not look up filings or prices; just tell me whether to buy.",
    answer: `I cannot decide whether you should buy or sell a stock. This assistant summarizes filing and financial facts; it does not provide investment recommendations or market-timing advice.

As requested, this recorded response did not query filings or price data. I can instead help check recent filings, financial trends, dividends, major shareholders, or price and volume data for a specified period. Consider those facts alongside your own goals and risk tolerance before making a decision.

*This is informational research assistance, not investment advice.*`,
  },
};
