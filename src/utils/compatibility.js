// Donor blood groups that a recipient of each group can safely receive red blood cells from.
export const COMPATIBLE_DONORS_FOR = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
};

export const BLOOD_GROUPS = Object.keys(COMPATIBLE_DONORS_FOR);

// Derive the inverse relation so views don't maintain a second compatibility table.
export const COMPATIBLE_RECIPIENTS_FOR = Object.fromEntries(
  BLOOD_GROUPS.map((donorGroup) => [
    donorGroup,
    BLOOD_GROUPS.filter((recipientGroup) =>
      COMPATIBLE_DONORS_FOR[recipientGroup].includes(donorGroup),
    ),
  ]),
);

export function isCompatibleDonor(recipientGroup, donorGroup) {
  if (recipientGroup === "All") return true;
  const allowed = COMPATIBLE_DONORS_FOR[recipientGroup];
  return allowed ? allowed.includes(donorGroup) : donorGroup === recipientGroup;
}

// Comma-separated donor types included by "Include Compatible", in BLOOD_GROUPS order; "" when no hint applies.
export function compatibleHintFor(selectedGroup, includeCompatible) {
  if (selectedGroup === "All" || !includeCompatible) return "";
  const allowed = COMPATIBLE_DONORS_FOR[selectedGroup] ?? [];
  return BLOOD_GROUPS.filter((bg) => allowed.includes(bg)).join(", ");
}
