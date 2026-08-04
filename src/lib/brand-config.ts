// Organization branding used by exported PDFs, letters and templates. UI-only store.
import { createStore } from "@/lib/store";
import logoAsset from "@/assets/seereon-logo.jpg.asset.json";

export type BrandConfig = {
  name: string;
  tagline: string;
  logo: string; // data URL or remote URL
  address: string;
  email: string;
  phone: string;
  website: string;
  footer: string;
  accent: string;
};

export const brandStore = createStore<BrandConfig>({
  name: "Seereon Consulting & IT Services",
  tagline: "Consulting. Technology. Growth.",
  logo: logoAsset.url,
  address: "Prestige Tech Park, Marathahalli, Bengaluru 560103, Karnataka, India",
  email: "people@seereon.com",
  phone: "+91 80 4567 8900",
  website: "www.seereon.com",
  footer: "This is a system generated document from SeerHR and does not require a physical signature unless stated otherwise.",
  accent: "#0f766e",
});

export const setBrand = (patch: Partial<BrandConfig>) =>
  brandStore.set((p) => ({ ...p, ...patch }));
