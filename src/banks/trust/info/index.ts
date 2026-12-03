import { BankInfo } from "@/banks/core/bank_info";
import logo from "./logo.webp";

export class TrustBankInfo extends BankInfo {
  constructor() {
    super({
      id: "trust",
      name: "Trust Bank",
      website: "https://trustbank.sg/",
      description: 'Trust Bank is a Singapore digital bank backed by Standard Chartered and FairPrice Group, offering the Signature, Zen and Flex savings plans.',
      logo,
      mas: {
        tier: "Full Bank",
        institution: "Trust Bank Singapore Limited",
        url: "https://eservices.mas.gov.sg/fid/institution/detail/237846-TRUST-BANK-SINGAPORE-LIMITED",
      },
    });
  }
}
