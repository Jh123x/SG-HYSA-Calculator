import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShareButton } from "./ShareButton";
import { type Profile, NewProfile } from "@/types/profile";

afterEach(() => {
  Reflect.deleteProperty(navigator, "share");
  vi.restoreAllMocks();
});

describe("ShareButton", () => {
  it("should match snapshot", () => {
    const profile: Profile = NewProfile({});
    const { asFragment } = render(<ShareButton profile={profile}></ShareButton>);
    expect(asFragment()).toMatchSnapshot()
  })

  it("opens the native share sheet when the browser supports it", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: share,
    });

    render(<ShareButton profile={NewProfile({ Savings: 50_000 })} />);
    fireEvent.click(screen.getByRole("button", { name: /Share/ }));

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    expect(share.mock.calls[0][0]).toMatchObject({
      title: "SG HYSA Calculator",
      url: expect.stringContaining("Savings=50000"),
    });
  });
});
