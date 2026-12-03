import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.png";

export class GxsInfo extends BankInfo {
  constructor() {
    super({
      id: "gxs",
      name: "GXS",
      website: "https://www.gxs.com.sg/",
      logo,
      mas: {
        tier: "Local Bank",
        institution: "GXS Bank Pte. Ltd.",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/247573-GXS-BANK-PTE-LTD",
      },
    });
  }
}
