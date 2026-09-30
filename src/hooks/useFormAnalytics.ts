"use client";

import { useEffect, useRef } from "react";
import {
  trackFormView,
  trackFormStart,
  trackFormSubmit,
  trackFormError,
} from "@/src/lib/analytics";

interface UseFormAnalyticsOptions {
  formId: string;
  formName: string;
  formDestination?: string;
}

export function useFormAnalytics({
  formId,
  formName,
  formDestination,
}: UseFormAnalyticsOptions) {
  const hasStartedRef = useRef(false);

  // 1. Automatically track form view when component is mounted
  useEffect(() => {
    trackFormView({
      form_id: formId,
      form_name: formName,
      form_destination: formDestination,
    });
  }, [formId, formName, formDestination]);

  // 2. Track first user interaction / typing
  const onFieldInteraction = (fieldName?: string) => {
    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      trackFormStart({
        form_id: formId,
        form_name: formName,
        first_field: fieldName,
        form_destination: formDestination,
      });
    }
  };

  // 3. Track successful submission
  const onSubmitSuccess = (extraPayload?: Record<string, unknown>) => {
    trackFormSubmit({
      form_id: formId,
      form_name: formName,
      form_destination: formDestination,
      ...(extraPayload || {}),
    });
  };

  // 4. Track validation / submission error
  const onSubmitError = (errorMessage: string, fieldName?: string) => {
    trackFormError({
      form_id: formId,
      form_name: formName,
      error_message: errorMessage,
      error_field: fieldName,
      form_destination: formDestination,
    });
  };

  return {
    onFieldInteraction,
    onSubmitSuccess,
    onSubmitError,
  };
}
