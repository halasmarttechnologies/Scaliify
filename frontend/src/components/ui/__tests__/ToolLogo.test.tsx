import { render, screen } from "@testing-library/react";
import { ToolLogo } from "../ToolLogo";

describe("ToolLogo", () => {
  it("renders the brand logo with the tool name as alt text", () => {
    render(<ToolLogo id="deel" />);
    const img = screen.getByRole("img", { name: "Deel" });
    expect(img).toBeInTheDocument();
    expect(img.getAttribute("src")).toContain("deel.webp");
  });

  it("uses the square canvas for a symbol-only mark", () => {
    render(<ToolLogo id="greenhouse" />);
    const img = screen.getByRole("img", { name: "Greenhouse" });
    // Equal width/height keeps the bare "g" from floating in a wide box.
    expect(img.getAttribute("width")).toBe(img.getAttribute("height"));
  });

  it("uses the wide canvas for a wordmark", () => {
    render(<ToolLogo id="ashby" />);
    const img = screen.getByRole("img", { name: "Ashby" });
    expect(Number(img.getAttribute("width"))).toBeGreaterThan(
      Number(img.getAttribute("height"))
    );
  });

  it("applies the caller's height class", () => {
    const { container } = render(<ToolLogo id="deel" className="h-5" />);
    expect(container.querySelector("img")?.className).toContain("h-5");
  });

  it("falls back to the supplied name for an unknown id", () => {
    // The partnership cards reference tools that are not in the grid list.
    render(<ToolLogo id="personio" name="Personio" />);
    expect(screen.getByText("Personio")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("renders nothing for an unknown id with no name", () => {
    const { container } = render(<ToolLogo id="not-a-tool" />);
    expect(container).toBeEmptyDOMElement();
  });
});
