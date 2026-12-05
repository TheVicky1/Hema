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

export function isCompatibleDonor(recipientGroup, donorGroup) {
  if (recipientGroup === "All") return true;
  const allowed = COMPATIBLE_DONORS_FOR[recipientGroup];
  return allowed ? allowed.includes(donorGroup) : donorGroup === recipientGroup;
}
