/** Everything the owner is likely to change lives in this one file. */
export const site = {
  name: "Permit Wire",
  tagline: "New building permits, sorted by trade, in your inbox every morning",
  /** Your public address once you have a domain, no trailing slash. */
  url: process.env.SITE_URL ?? "https://charcoz1.github.io/Permit-Wire",
  /** Price shown on the site, per city per month. */
  price: 39,
  /** Price for every city we cover, per month. Aimed at suppliers and companies that work several markets. */
  priceAll: 199,
  /** Stripe Payment Link for the every-city plan. */
  checkoutUrlAll: "",
  /** Your Stripe Payment Link (https://buy.stripe.com/...). While empty, the site says sign-ups are not open yet. */
  checkoutUrl: "",
  /** An address buyers can write to. While empty, no contact link is shown. */
  contactEmail: "",
};

/** Path to a file in public/, correct whether or not the site lives in a sub-folder. */
export const asset = (path: string): string => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
