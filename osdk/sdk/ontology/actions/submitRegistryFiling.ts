import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace submitRegistryFiling {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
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
    entityId: {
      displayName: 'EntityId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    filingId: {
      displayName: 'FilingId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    filingType: {
      displayName: 'FilingType';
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
    isApproved: {
      displayName: 'IsApproved';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    reviewDays: {
      displayName: 'ReviewDays';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    submissionDate: {
      displayName: 'SubmissionDate';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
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
   * Creates and submits a new corporate registry filing (商業登記) to MOJ's Legal Affairs Bureau for the associated operator.
   */
  export interface Params {
    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId?: ActionParam.PrimitiveType<'string'> | null;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly filingId: ActionParam.PrimitiveType<'string'>;

    readonly filingType: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isApproved?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly reviewDays?: ActionParam.PrimitiveType<'integer'> | null;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly submissionDate: ActionParam.PrimitiveType<'timestamp'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Creates and submits a new corporate registry filing (商業登記) to MOJ's Legal Affairs Bureau for the associated operator.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: submitRegistryFiling.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<submitRegistryFiling.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Creates and submits a new corporate registry filing (商業登記) to MOJ's Legal Affairs Bureau for the associated operator.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} [entityId]
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} filingId
 * @param {ActionParam.PrimitiveType<"string">} filingType
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [isApproved]
 * @param {ActionParam.PrimitiveType<"integer">} [reviewDays]
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"timestamp">} submissionDate
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface submitRegistryFiling extends ActionDefinition<submitRegistryFiling.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'submitRegistryFiling';
    description: "Creates and submits a new corporate registry filing (商業登記) to MOJ's Legal Affairs Bureau for the associated operator.";
    displayName: 'Submit Registry Filing';
    modifiedEntities: {
      RegistryFiling: {
        created: true;
        modified: false;
      };
    };
    parameters: submitRegistryFiling.ParamsDefinition;
    rid: 'ri.action.submit-registry-filing';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'submit-registry-filing';

    signatures: submitRegistryFiling.Signatures;
  };
  apiName: 'submitRegistryFiling';
  type: 'action';
  unsanitizedApiName: 'submit-registry-filing';
  osdkMetadata: typeof $osdkMetadata;
}

export const submitRegistryFiling: submitRegistryFiling = {
  apiName: 'submitRegistryFiling',
  type: 'action',
  unsanitizedApiName: 'submit-registry-filing',
  osdkMetadata: $osdkMetadata,
};
