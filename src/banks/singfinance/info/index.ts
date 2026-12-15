import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class SingFinanceInfo extends BankInfo {
  constructor() {
    super({
      id: "singfinance",
      name: "SingFinance",
      website: "https://www.singfinance.com.sg/",
      description:
        "SingFinance (Sing Investments & Finance Limited) is a licensed Singapore finance company offering the GoSavers account.",
      logo,
      mas: {
        tier: "Finance Company",
        institution: "Sing Investments & Finance Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/148-SING-INVESTMENTS-FINANCE-LIMITED",
      },
    });
  }
}
