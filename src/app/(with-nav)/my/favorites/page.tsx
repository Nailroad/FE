import FavoritesScreen from "@/components/my/FavoritesScreen";
import { mockFavoriteShops } from "@/mocks/my/shops";

export default function FavoritesPage() {
  return <FavoritesScreen initialShops={mockFavoriteShops} />;
}
