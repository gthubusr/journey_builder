import type { GlobalPropertyGroup } from "@/services/GlobalDataService";

/** Stand-in global data (the brief lets us choose any). */
export const MOCK_GLOBAL_PROPERTY_GROUPS: GlobalPropertyGroup[] = [
  {
    id: "action",
    label: "Action Properties",
    properties: [
      { key: "action_id" },
      { key: "action_name" },
      { key: "initiated_at" },
      { key: "initiator_email" },
    ],
  },
  {
    id: "client_organization",
    label: "Client Organization Properties",
    properties: [
      { key: "organization_id" },
      { key: "organization_name" },
      { key: "organization_tier" },
      { key: "primary_contact_email" },
    ],
  },
];
