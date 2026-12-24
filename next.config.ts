import type { NextConfig } from "next";

// A second Vercel project serves this same repo as the pipeline map. It sets
// PIPELINE_MAP_HOME=1, which sends its home page to the widget
// version of the map (one look only, Bernardo Dec 24 2026). The demo project
// leaves the variable unset, so its home page stays the component showcase.
const mapIsHome = process.env.PIPELINE_MAP_HOME === "1";

const nextConfig: NextConfig = {
  async redirects() {
    return mapIsHome
      ? [{ source: "/", destination: "/map/embed", permanent: false }]
      : [];
  },
};

export default nextConfig;
