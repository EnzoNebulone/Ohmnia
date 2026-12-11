import type { NextConfig } from "next";
import pkg from "./package.json";

const nextConfig: NextConfig = {
  // La version sert de clé aux caches du navigateur (vignettes 3D) : une nouvelle version les refait.
  env: { NEXT_PUBLIC_OHMNIA_VERSION: pkg.version },
  async headers() {
    // Modèles 3D, textures et vignettes : gardés un jour par le navigateur, puis revalidés en tâche de fond.
    // Avant (max-age=0), chaque visite redemandait un par un les 56 modèles de coiffure et leurs textures.
    const cache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }];
    return ["/models/:path*", "/etabli/:path*", "/boss/:path*", "/missions/:path*"].map((source) => ({ source, headers: cache }));
  },
};

export default nextConfig;
