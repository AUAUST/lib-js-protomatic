/**
 * A scale as kept in a file, its steps in order whatever their names.
 */
export interface ScaleSteps {
  written: readonly string[];
  steps: readonly (readonly [name: string, value: string])[];
}
