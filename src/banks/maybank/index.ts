import { Bank } from "@/banks/core/bank";
import { MaybankIsavvyAccount } from "./account/isavvy";
import { MaybankIsavvyPlusAccount } from "./account/isavvy-plus";
import { MaybankSaveUpAccount } from "./account/saveup";
import { MaybankInfo } from "./info";

export class Maybank extends Bank {
  readonly info = new MaybankInfo();
  readonly accounts = [
    new MaybankSaveUpAccount(),
    new MaybankIsavvyAccount(),
    new MaybankIsavvyPlusAccount(),
  ];
}
