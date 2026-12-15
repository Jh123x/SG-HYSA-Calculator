import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class SingapuraFinanceInfo extends BankInfo {
  constructor() {
    super({
      id: "singapura-finance",
      name: "Singapura Finance",
      website: "https://singapurafinance.com.sg/",
      description:
        "Singapura Finance is a licensed Singapore finance company offering deposits and the Vivid Savings account.",
      logo,
      mas: {
        tier: "Finance Company",
        institution: "Singapura Finance Ltd",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/177-SINGAPURA-FINANCE-LTD",
      },
    });
  }
}
