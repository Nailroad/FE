import CustomerOnboardingScreen from "@/components/onboarding/CustomerOnboardingScreen";
import { MOCK_PREFERENCE_DESIGN_COLUMNS } from "@/mocks/onboarding/preferenceDesigns";

export default function CustomerOnboardingPage() {
  return <CustomerOnboardingScreen designColumns={MOCK_PREFERENCE_DESIGN_COLUMNS} />;
}
