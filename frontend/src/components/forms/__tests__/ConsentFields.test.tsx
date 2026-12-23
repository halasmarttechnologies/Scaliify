import { render, screen, fireEvent } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { vi } from "vitest";
import en from "../../../../messages/en.json";
import { ConsentFields } from "../ConsentFields";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));

function renderFields(props: Partial<React.ComponentProps<typeof ConsentFields>> = {}) {
  const onPrivacyChange = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <ConsentFields idPrefix="test" privacy={false} onPrivacyChange={onPrivacyChange} {...props} />
    </NextIntlClientProvider>
  );
  return { onPrivacyChange };
}

describe("ConsentFields", () => {
  it("renders a required, unticked privacy box linking to the policy", () => {
    const { onPrivacyChange } = renderFields();
    const box = screen.getByRole("checkbox", { name: /privacy policy/i });
    expect(box).toBeRequired();
    expect(box).not.toBeChecked();
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");
    fireEvent.click(box);
    expect(onPrivacyChange).toHaveBeenCalledWith(true);
  });

  it("hides the newsletter tick unless both newsletter props are given", () => {
    renderFields();
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
  });

  it("shows an optional, unticked newsletter tick when asked", () => {
    renderFields({ newsletter: false, onNewsletterChange: vi.fn() });
    const newsletter = screen.getByRole("checkbox", { name: /newsletter/i });
    expect(newsletter).not.toBeRequired();
    expect(newsletter).not.toBeChecked();
  });

  it("shows the optional vendor-sharing tick only when asked, unticked", () => {
    renderFields({ vendorSharing: false, onVendorSharingChange: vi.fn() });
    const vendor = screen.getByRole("checkbox", { name: /recommended vendors/i });
    expect(vendor).not.toBeRequired();
    expect(vendor).not.toBeChecked();
  });
});
