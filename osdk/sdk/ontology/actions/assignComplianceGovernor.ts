import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace assignComplianceGovernor {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    activeSince: {
      displayName: 'ActiveSince';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    certificationLevel: {
      displayName: 'CertificationLevel';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governorId: {
      displayName: 'GovernorId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governorName: {
      displayName: 'GovernorName';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isOnDuty: {
      displayName: 'IsOnDuty';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Assigns an independent Corporate & Immigration Compliance Governor to oversee an operator's MOJ-regulated compliance activities.
   */
  export interface Params {
    readonly activeSince: ActionParam.PrimitiveType<'timestamp'>;

    readonly certificationLevel: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly governorId: ActionParam.PrimitiveType<'string'>;

    readonly governorName: ActionParam.PrimitiveType<'string'>;

    readonly isOnDuty?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Assigns an independent Corporate & Immigration Compliance Governor to oversee an operator's MOJ-regulated compliance activities.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: assignComplianceGovernor.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<assignComplianceGovernor.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Assigns an independent Corporate & Immigration Compliance Governor to oversee an operator's MOJ-regulated compliance activities.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} activeSince
 * @param {ActionParam.PrimitiveType<"string">} certificationLevel
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} governorId
 * @param {ActionParam.PrimitiveType<"string">} governorName
 * @param {ActionParam.PrimitiveType<"boolean">} [isOnDuty]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface assignComplianceGovernor extends ActionDefinition<assignComplianceGovernor.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'assignComplianceGovernor';
    description: "Assigns an independent Corporate & Immigration Compliance Governor to oversee an operator's MOJ-regulated compliance activities.";
    displayName: 'Assign Compliance Governor';
    modifiedEntities: {
      ComplianceGovernor: {
        created: true;
        modified: false;
      };
    };
    parameters: assignComplianceGovernor.ParamsDefinition;
    rid: 'ri.action.assign-compliance-governor';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'assign-compliance-governor';

    signatures: assignComplianceGovernor.Signatures;
  };
  apiName: 'assignComplianceGovernor';
  type: 'action';
  unsanitizedApiName: 'assign-compliance-governor';
  osdkMetadata: typeof $osdkMetadata;
}

export const assignComplianceGovernor: assignComplianceGovernor = {
  apiName: 'assignComplianceGovernor',
  type: 'action',
  unsanitizedApiName: 'assign-compliance-governor',
  osdkMetadata: $osdkMetadata,
};
