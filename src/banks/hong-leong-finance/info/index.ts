import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class HongLeongFinanceInfo extends BankInfo {
  constructor() {
    super({
      id: "hong-leong-finance",
      name: "Hong Leong Finance",
      website: "https://www.hlf.com.sg/",
      description:
        "Hong Leong Finance is one of Singapore's licensed finance companies, taking deposits and offering the Premium SAVER account.",
      logo,
      mas: {
        tier: "Finance Company",
        institution: "Hong Leong Finance Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/136-HONG-LEONG-FINANCE-LIMITED",
      },
    });
  }
}
