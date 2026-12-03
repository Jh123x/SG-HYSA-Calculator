import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class BocInfo extends BankInfo {
  constructor() {
    super({
      id: "boc",
      name: "Bank of China",
      website: "https://www.bankofchina.com/sg/",
      description: "Bank of China's Singapore branch offers the SuperSaver and SmartSaver accounts.",
      logo,
      mas: {
        tier: "Qualifying Full Bank",
        institution: "Bank of China Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/3026-BANK-OF-CHINA-LIMITED",
        also: ["SGS Primary Dealer"],
      },
    });
  }
}
