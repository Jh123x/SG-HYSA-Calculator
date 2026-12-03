import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class UobInfo extends BankInfo {
  constructor() {
    super({
      id: "uob",
      name: "UOB",
      website: "https://www.uob.com.sg/",
      description: 'United Overseas Bank is a Singapore bank offering the UOB One account, which rewards salary crediting, card spend and GIRO transactions.',
      logo,
      mas: {
        tier: "Local Bank",
        institution: "United Overseas Bank Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/109-UNITED-OVERSEAS-BANK-LIMITED",
        also: ["SGS Primary Dealer"],
      },
    });
  }
}
