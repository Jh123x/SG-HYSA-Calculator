import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.png";

export class OcbcInfo extends BankInfo {
  constructor() {
    super({
      id: "ocbc",
      name: "OCBC",
      website: "https://www.ocbc.com/",
      logo,
      mas: {
        tier: "Local Bank",
        institution: "Oversea-Chinese Banking Corporation Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/108-OVERSEA-CHINESE-BANKING-CORPORATION-LIMITED",
        also: ["SGS Primary Dealer"],
      },
    });
  }
}
