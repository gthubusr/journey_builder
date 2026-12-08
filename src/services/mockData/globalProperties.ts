import type { GlobalPropertyGroup } from "@/services/GlobalDataService";

/** Stand-in global data (the brief lets us choose any). */
export const MOCK_GLOBAL_PROPERTY_GROUPS: GlobalPropertyGroup[] = [
  {
    id: "action",
    label: "Action Properties",
    properties: [
      { key: "action_id", dataType: "string" },
      { key: "action_name", dataType: "string" },
      { key: "initiated_at", dataType: "string" },
      { key: "initiator_email", dataType: "string" },
    ],
  },
  {
    id: "client_organization",
    label: "Client Organization Properties",
    properties: [
      { key: "organization_id", dataType: "string" },
      { key: "organization_name", dataType: "string" },
      { key: "organization_tier", dataType: "string" },
      { key: "primary_contact_email", dataType: "string" },
    ],
  },
];
