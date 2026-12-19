import { Link } from "react-router-dom";
import { Button, Footer, Navbar } from "../components/ui";

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar variant="storefront" />

      <main className="container-bwk flex flex-col items-center justify-center py-16 text-center">
        {/* Bewakoof-inspired UFO abducting tee 404 illustration */}
        <div className="relative mb-6 flex items-center justify-center gap-3 select-none">
          <span className="text-[84px] font-black leading-none text-[#212121]">
            4
          </span>
          <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[#fff9c4] border-2 border-[#fdd835] shadow-sm">
            <span className="text-xs font-extrabold tracking-widest text-[#212121] uppercase">
              UFO
            </span>
            <span className="mt-0.5 text-[28px] font-black leading-none text-[#212121]">
              0
            </span>
          </div>
          <span className="text-[84px] font-black leading-none text-[#212121]">
            4
          </span>
        </div>

        <h1 className="text-2xl font-extrabold text-[#212121]">Oh SNAP !</h1>
        <p className="mt-2 max-w-md text-sm text-[#757575]">
          The page you&apos;re looking for seems to have been abducted or moved.
          Let&apos;s get you back to fresh streetwear drops.
        </p>

        <div className="mt-6 flex items-center gap-3">
          <Link to="/">
            <Button variant="primary" size="md">
              GO TO HOME
            </Button>
          </Link>
          <Link to="/men-clothing">
            <Button variant="outline" size="md">
              SHOP MEN
            </Button>
          </Link>
          <Link to="/women-clothing">
            <Button variant="outline" size="md">
              SHOP WOMEN
            </Button>
          </Link>
          <Link to="/accessories">
            <Button variant="outline" size="md">
              ACCESSORIES
            </Button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
