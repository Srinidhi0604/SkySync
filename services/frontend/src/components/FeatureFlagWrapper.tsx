/**
 * Feature Flag Wrapper Component
 * 
 * Wraps new cinematic UI components and provides fallback to legacy UI
 * when FEATURE_FLAG_NEW_UI is disabled.
 */

import React from 'react';
import { FEATURE_FLAG_NEW_UI } from '../services/api-cinematic';

type FeatureFlagWrapperProps = {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  feature?: 'cinematic_ui' | 'new_booking_flow' | 'advanced_search';
};

export const FeatureFlagWrapper: React.FC<FeatureFlagWrapperProps> = ({
  children,
  fallback,
  feature = 'cinematic_ui',
}) => {
  // Check feature flag
  const isEnabled = FEATURE_FLAG_NEW_UI;

  if (!isEnabled && fallback) {
    return <>{fallback}</>;
  }

  if (!isEnabled) {
    // Default fallback: render nothing or show message
    return (
      <div className="p-8 text-center text-gray-500">
        This feature is currently disabled. Enable FEATURE_FLAG_NEW_UI to access.
      </div>
    );
  }

  return <>{children}</>;
};

/**
 * Hook to check feature flag status
 */
export function useFeatureFlag(feature: string = 'cinematic_ui'): boolean {
  return FEATURE_FLAG_NEW_UI;
}

/**
 * Example usage in routing:
 * 
 * ```tsx
 * <Route path="/dashboard">
 *   <FeatureFlagWrapper
 *     fallback={<LegacyDashboard />}
 *   >
 *     <DashboardPage />
 *   </FeatureFlagWrapper>
 * </Route>
 * ```
 */

