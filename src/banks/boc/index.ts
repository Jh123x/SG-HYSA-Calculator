import { Bank } from "@/banks/core/bank";
import { BocSmartSaverAccount } from "./account/smartsaver";
import { BocSuperSaverAccount } from "./account/supersaver";
import { BocInfo } from "./info";

export class BocBank extends Bank {
  readonly info = new BocInfo();
  readonly accounts = [
    new BocSuperSaverAccount(),
    new BocSmartSaverAccount(),
  ];
}
