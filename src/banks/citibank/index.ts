import { Bank } from "@/banks/core/bank";
import { CitiInterestBoosterAccount } from "./account/interest-booster";
import { CitiWealthFirstAccount } from "./account/wealth-first";
import { CitibankInfo } from "./info";

export class Citibank extends Bank {
  readonly info = new CitibankInfo();
  readonly accounts = [
    new CitiWealthFirstAccount(),
    new CitiInterestBoosterAccount(),
  ];
}
