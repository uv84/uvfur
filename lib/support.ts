export const SUPPORT_REQUEST_TYPES = [
  { value: "purchased_registration", label: "Purchased registration" },
  { value: "commercial_appliance_support", label: "Commercial appliances support" },
  { value: "repair_request", label: "Repair request" },
] as const;

export type SupportRequestType = (typeof SUPPORT_REQUEST_TYPES)[number]["value"];
