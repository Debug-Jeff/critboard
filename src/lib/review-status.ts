export type ReviewStatusValue =
  | "NEEDS_REVIEW"
  | "CHANGES_REQUESTED"
  | "APPROVED"
  | "SHIPPED";

export const REVIEW_STATUS_ORDER: ReviewStatusValue[] = [
  "NEEDS_REVIEW",
  "CHANGES_REQUESTED",
  "APPROVED",
  "SHIPPED",
];

export const REVIEW_STATUS_META: Record<
  ReviewStatusValue,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  NEEDS_REVIEW: {
    label: "Needs review",
    shortLabel: "Needs review",
    badgeClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dotClass: "bg-amber-500",
  },
  CHANGES_REQUESTED: {
    label: "Changes requested",
    shortLabel: "Changes",
    badgeClass:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    dotClass: "bg-rose-500",
  },
  APPROVED: {
    label: "Approved",
    shortLabel: "Approved",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dotClass: "bg-emerald-500",
  },
  SHIPPED: {
    label: "Shipped",
    shortLabel: "Shipped",
    badgeClass:
      "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    dotClass: "bg-sky-500",
  },
};
