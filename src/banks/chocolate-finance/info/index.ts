import { InstitutionInfo } from "@/banks/core/institution_info";
import logo from "./logo.webp";

export class ChocolateFinanceInfo extends InstitutionInfo {
  constructor() {
    super({
      id: "chocolate-finance",
      routeSegment: "chocolate",
      name: "Chocolate Finance",
      website: "https://www.chocolatefinance.com/",
      description: 'Chocolate Finance is an investment platform, not a MAS-regulated bank, offering a savings-style product with a Top-Up Programme.',
      logo,
    });
  }
}
