import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class HlBankInfo extends BankInfo {
  constructor() {
    super({
      id: "hl-bank",
      name: "HL Bank",
      website: "https://www.hlbank.com.sg/",
      description:
        "HL Bank is the Singapore branch of Malaysia's Hong Leong Bank, offering the no-conditions iSavings account.",
      logo,
      mas: {
        tier: "Full Bank",
        institution: "HL Bank",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/3043-HL-BANK",
      },
    });
  }
}
