import type { Interaction } from "@/types";
import { REQUIRED_FIELDS } from "@/constants";

export interface ValidationError {
  field: string;
  message: string;
}

export function validateInteraction(formData: Partial<Interaction>): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!formData.hcp_id) {
    errors.push({
      field: REQUIRED_FIELDS.HCP_ID,
      message: "HCP is required",
    });
  }

  if (!formData.interaction_type) {
    errors.push({
      field: REQUIRED_FIELDS.INTERACTION_TYPE,
      message: "Interaction type is required",
    });
  }

  return errors;
}

export function isValidInteraction(formData: Partial<Interaction>): boolean {
  return validateInteraction(formData).length === 0;
}

export function getFieldError(field: string, errors: ValidationError[]): string | undefined {
  return errors.find((error) => error.field === field)?.message;
}
