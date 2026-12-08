import { AccountInfo } from "@/banks/core/account_info";
import logo from "./logo.webp";

export class PosbSavingsInfo extends AccountInfo {
  constructor() {
    super({
      slug: "posb-savings-account",
      routeSegment: "posb-savings-account",
      name: "POSB Savings",
      url: "https://www.posb.com.sg/personal/accounts/default.page",
      logo,
      description:
        "Standard everyday savings account: 0.05% p.a. on the entire balance.\nNo bonus categories, salary credit or card spend required.",
    });
  }
}
