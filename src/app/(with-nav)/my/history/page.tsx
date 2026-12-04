import TreatmentHistoryScreen from "@/components/my/TreatmentHistoryScreen";
import { mockTreatments } from "@/mocks/my/treatments";

export default function TreatmentHistoryPage() {
  return <TreatmentHistoryScreen treatments={mockTreatments} />;
}
