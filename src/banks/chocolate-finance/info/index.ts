import { InstitutionInfo } from "@/banks/core/institution_info";
import logo from "./logo.png";

export class ChocolateFinanceInfo extends InstitutionInfo {
  constructor() {
    super({
      id: "chocolate-finance",
      name: "Chocolate Finance",
      website: "https://www.chocolatefinance.com/",
      logo,
    });
  }
}
