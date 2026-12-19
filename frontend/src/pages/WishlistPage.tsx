import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button, Footer, Navbar, ProductCard, SkeletonCard } from "../components/ui";
import {
  useToggleWishlistMutation,
  useWishlistQuery,
} from "../hooks/useCartWishlist";

export function WishlistPage() {
  const navigate = useNavigate();
  const { data: wishlist, isLoading } = useWishlistQuery();
  const toggleWishlistMut = useToggleWishlistMutation();

  const items = wishlist?.items ?? [];

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        variant="storefront"
        showUtilityBar={false}
        onSearchSubmit={(q) => navigate(`/search?q=${encodeURIComponent(q)}`)}
      />

      <main className="container-bwk py-8">
        <h1 className="mb-6 text-xl font-bold text-[#212121]">
          My Wishlist{" "}
          <span className="font-normal text-[#757575]">
            ({items.length} {items.length === 1 ? "Item" : "Items"})
          </span>
        </h1>

        {isLoading && (
          <div className="grid grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {!isLoading && items.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-[0.75rem] border border-[#eeeeee] bg-[#fafafa] py-20 text-center">
            <Heart className="h-12 w-12 text-[#bdbdbd]" />
            <h2 className="mt-4 text-lg font-bold text-[#212121]">
              Your wishlist is empty
            </h2>
            <p className="mt-1 text-xs text-[#757575]">
              Tap the heart icon on any product to save it here.
            </p>
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate("/products")}
              className="mt-5"
            >
              Explore Products
            </Button>
          </div>
        )}

        {!isLoading && items.length > 0 && (
          <div className="grid grid-cols-4 gap-5">
            {items.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted
                onToggleWishlist={(productId) =>
                  toggleWishlistMut.mutate({
                    productId,
                    currentlyWishlisted: true,
                    productSnapshot: product,
                  })
                }
                onClick={(p) => navigate(`/products/${p.id}`)}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
