import { Package } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button, Footer, Navbar } from "../components/ui";

export function OrdersPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar
        variant="storefront"
        showUtilityBar={false}
        onSearchSubmit={(q) => navigate(`/search?q=${encodeURIComponent(q)}`)}
      />

      <main className="container-bwk py-10">
        <h1 className="mb-6 text-xl font-bold text-[#212121]">My Orders</h1>
        <div className="flex flex-col items-center justify-center rounded-[0.75rem] border border-[#e0e0e0] bg-white py-20 text-center">
          <Package className="h-12 w-12 text-[#bdbdbd]" />
          <h2 className="mt-4 text-base font-bold text-[#212121]">
            No orders placed yet
          </h2>
          <p className="mt-1 text-xs text-[#757575]">
            Once you place a demo order from your bag, its status will appear here.
          </p>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate("/products")}
            className="mt-5"
          >
            Start Shopping
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
