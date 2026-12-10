import { AccountInfo } from "@/banks/core/account_info";

export class Ocbc360Info extends AccountInfo {
  constructor() {
    super({
      slug: "ocbc-360-account",
      routeSegment: "360-account",
      name: "OCBC 360",
      url: "https://www.ocbc.com/personal-banking/notices",
      description: "Visit the official website to find out more",
      intro:
        "OCBC 360 stacks separate bonuses for salary credit, card spending and a monthly balance increase, and adds more if you hold insurance or investment products with the bank. Those bonuses apply to the first S$100,000, so the calculator shows both the boosted rate below the cap and the slower base rate above it.",
    });
  }
}
