import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description: "SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});
export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description: "Palantir OSDK governed execution mode.",
});
export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description: "Green-Cross ADR-2608130100 egress posture (false by default).",
});
export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance state.",
});

export const domainGovernedArtifact = defineInterface({
  apiName: "DomainGovernedArtifact",
  displayName: "DomainGovernedArtifact",
  description: "Common governed interface for cloud-itonami/app-itonami-cloud-itonami-iso3166-jpn-moj under ADR-2608130100 and ADR-0093.",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: domainGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objOperatorEntity = defineObject({
  apiName: "OperatorEntity",
  displayName: "Operator Entity",
  pluralDisplayName: "Operator Entitys",
  description: "An already-incorporated operator (法人) that engages the compliance service for MOJ-regulated filings.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    legalName: str(),
    corporationNumber: str(),
    incorporationDate: ts(),
    prefectureCode: str(),
    isActive: bool(),
    governorId: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objRegistryFiling = defineObject({
  apiName: "RegistryFiling",
  displayName: "Registry Filing",
  pluralDisplayName: "Registry Filings",
  description: "A corporate or commercial registry filing (商業登記) submitted to MOJ's Legal Affairs Bureau (法務局).",
  primaryKeyPropertyApiName: "filingId",
  titlePropertyApiName: "filingId",
  implementsInterfaces: interfaceMapping,
  properties: {
    filingId: str(),
    filingType: str(),
    submissionDate: ts(),
    status: str(),
    reviewDays: int(),
    isApproved: bool(),
    entityId: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objResidencePermit = defineObject({
  apiName: "ResidencePermit",
  displayName: "Residence Permit",
  pluralDisplayName: "Residence Permits",
  description: "A status-of-residence (在留資格) record administered by MOJ's Immigration Services Agency (出入国在留管理庁) for foreign staff.",
  primaryKeyPropertyApiName: "permitId",
  titlePropertyApiName: "permitId",
  implementsInterfaces: interfaceMapping,
  properties: {
    permitId: str(),
    permitCategory: str(),
    holderNationality: str(),
    issueDate: ts(),
    expiryDate: ts(),
    isValid: bool(),
    entityId: str(),
    contractId: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objComplianceGovernor = defineObject({
  apiName: "ComplianceGovernor",
  displayName: "Compliance Governor",
  pluralDisplayName: "Compliance Governors",
  description: "An independent Corporate & Immigration Compliance Governor overseeing MOJ-regulated filings and residence permits for an operator.",
  primaryKeyPropertyApiName: "governorId",
  titlePropertyApiName: "governorId",
  implementsInterfaces: interfaceMapping,
  properties: {
    governorId: str(),
    governorName: str(),
    certificationLevel: str(),
    activeSince: ts(),
    isOnDuty: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objAuditLedgerEntry = defineObject({
  apiName: "AuditLedgerEntry",
  displayName: "Audit Ledger Entry",
  pluralDisplayName: "Audit Ledger Entrys",
  description: "An immutable audit trail entry recording compliance actions, filings, and permit changes.",
  primaryKeyPropertyApiName: "entryId",
  titlePropertyApiName: "entryId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entryId: str(),
    actionType: str(),
    recordedAt: ts(),
    actorId: str(),
    isVerified: bool(),
    filingId: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objPublicContract = defineObject({
  apiName: "PublicContract",
  displayName: "Public Sector Contract",
  pluralDisplayName: "Public Sector Contracts",
  description: "A Japanese public-sector contract under which foreign staff are engaged, triggering MOJ immigration compliance requirements.",
  primaryKeyPropertyApiName: "contractId",
  titlePropertyApiName: "contractId",
  implementsInterfaces: interfaceMapping,
  properties: {
    contractId: str(),
    contractTitle: str(),
    awardingAgency: str(),
    contractValue: dbl(),
    startDate: ts(),
    endDate: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkOperatorFiling = defineLink({
  apiName: "operatorFiling",
  one: {
    object: objOperatorEntity,
    metadata: {
      apiName: "filingRecords",
      displayName: "filingRecords",
      pluralDisplayName: "filingRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objRegistryFiling,
    metadata: {
      apiName: "operatorEntity",
      displayName: "operatorEntity",
      pluralDisplayName: "operatorEntity",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkOperatorResidencePermit = defineLink({
  apiName: "operatorResidencePermit",
  one: {
    object: objOperatorEntity,
    metadata: {
      apiName: "permitRecords",
      displayName: "permitRecords",
      pluralDisplayName: "permitRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objResidencePermit,
    metadata: {
      apiName: "operatorEntity",
      displayName: "operatorEntity",
      pluralDisplayName: "operatorEntity",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkGovernorOverseesOperator = defineLink({
  apiName: "governorOverseesOperator",
  one: {
    object: objComplianceGovernor,
    metadata: {
      apiName: "overseenOperators",
      displayName: "overseenOperators",
      pluralDisplayName: "overseenOperators",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objOperatorEntity,
    metadata: {
      apiName: "governingComplianceGovernor",
      displayName: "governingComplianceGovernor",
      pluralDisplayName: "governingComplianceGovernor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "governorId",
});

export const linkFilingAuditTrail = defineLink({
  apiName: "filingAuditTrail",
  one: {
    object: objRegistryFiling,
    metadata: {
      apiName: "auditEntries",
      displayName: "auditEntries",
      pluralDisplayName: "auditEntries",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objAuditLedgerEntry,
    metadata: {
      apiName: "sourceFiling",
      displayName: "sourceFiling",
      pluralDisplayName: "sourceFiling",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "filingId",
});

export const linkContractRequiresPermit = defineLink({
  apiName: "contractRequiresPermit",
  one: {
    object: objPublicContract,
    metadata: {
      apiName: "requiredPermits",
      displayName: "requiredPermits",
      pluralDisplayName: "requiredPermits",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objResidencePermit,
    metadata: {
      apiName: "supportingContract",
      displayName: "supportingContract",
      pluralDisplayName: "supportingContract",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "contractId",
});

export const actionSubmitRegistryFiling = defineCreateObjectAction({
  objectType: objRegistryFiling,
  apiName: "submit-registry-filing",
  displayName: "Submit Registry Filing",
  description: "Creates and submits a new corporate registry filing (商業登記) to MOJ's Legal Affairs Bureau for the associated operator.",
  status: "active",
  parameterConfiguration: {
    filingId: reqStr(),
    filingType: reqStr(),
    submissionDate: reqTs(),
    status: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRenewResidencePermit = defineCreateObjectAction({
  objectType: objResidencePermit,
  apiName: "renew-residence-permit",
  displayName: "Renew Residence Permit",
  description: "Initiates a renewal process for an expiring status-of-residence (在留資格) permit through the Immigration Services Agency.",
  status: "active",
  parameterConfiguration: {
    permitId: reqStr(),
    permitCategory: reqStr(),
    holderNationality: reqStr(),
    issueDate: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionAssignComplianceGovernor = defineCreateObjectAction({
  objectType: objComplianceGovernor,
  apiName: "assign-compliance-governor",
  displayName: "Assign Compliance Governor",
  description: "Assigns an independent Corporate & Immigration Compliance Governor to oversee an operator's MOJ-regulated compliance activities.",
  status: "active",
  parameterConfiguration: {
    governorId: reqStr(),
    governorName: reqStr(),
    certificationLevel: reqStr(),
    activeSince: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordAuditEntry = defineCreateObjectAction({
  objectType: objAuditLedgerEntry,
  apiName: "record-audit-entry",
  displayName: "Record Audit Entry",
  description: "Appends an immutable audit ledger entry documenting a compliance action, filing change, or permit modification.",
  status: "active",
  parameterConfiguration: {
    entryId: reqStr(),
    actionType: reqStr(),
    recordedAt: reqTs(),
    actorId: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionDeactivateOperator = defineCreateObjectAction({
  objectType: objOperatorEntity,
  apiName: "deactivate-operator",
  displayName: "Deactivate Operator",
  description: "Marks an operator entity as inactive, halting further registry filings and triggering permit review obligations.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    legalName: reqStr(),
    corporationNumber: reqStr(),
    incorporationDate: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
