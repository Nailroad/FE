import MyScreen from "@/components/my/MyScreen";
import { mockMyProfile } from "@/mocks/my/profile";

export default function MyPage() {
  return <MyScreen profile={mockMyProfile} />;
}
