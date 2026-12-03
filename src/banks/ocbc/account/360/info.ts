import { AccountInfo } from "@/banks/core/account_info";

export class Ocbc360Info extends AccountInfo {
  constructor() {
    super({
      slug: "ocbc-360-account",
      routeSegment: "360-account",
      name: "OCBC 360",
      url: "https://www.ocbc.com/personal-banking/notices",
      description: "Visit the official website to find out more",
    });
  }
}
