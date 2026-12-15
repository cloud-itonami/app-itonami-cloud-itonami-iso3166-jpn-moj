export const REPO_FULL_NAME = "cloud-itonami/app-itonami-cloud-itonami-iso3166-jpn-moj" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-cloud-itonami-iso3166--v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.jpnmojregistryimmigrationcompliance" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiCloudItonamiIso3166JpnMoj" as const;
export const ONTOLOGY_DISPLAY_NAME = "MOJ Corporate Registry & Immigration Compliance Ontology" as const;
export const ONTOLOGY_SUMMARY = "Ontology for navigating MOJ-administered corporate registry filings (商業登記) and status-of-residence (在留資格) compliance for operators with foreign staff on Japanese public-sector contracts." as const;
export const INTERFACE_API_NAME = "DomainGovernedArtifact" as const;
export const SDK_PACKAGE_NAME = "@itonami/jpn-moj-registry-immigration-compliance-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "OperatorEntity": "entityId",
  "RegistryFiling": "filingId",
  "ResidencePermit": "permitId",
  "ComplianceGovernor": "governorId",
  "AuditLedgerEntry": "entryId",
  "PublicContract": "contractId"
} as const;
export const ACTION_BINDINGS = {
  "submit-registry-filing": {
    "objectType": "RegistryFiling",
    "primaryKey": "filingId"
  },
  "renew-residence-permit": {
    "objectType": "ResidencePermit",
    "primaryKey": "permitId"
  },
  "assign-compliance-governor": {
    "objectType": "ComplianceGovernor",
    "primaryKey": "governorId"
  },
  "record-audit-entry": {
    "objectType": "AuditLedgerEntry",
    "primaryKey": "entryId"
  },
  "deactivate-operator": {
    "objectType": "OperatorEntity",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
