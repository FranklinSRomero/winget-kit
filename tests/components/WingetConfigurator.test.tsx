import { fireEvent, render, screen } from "@testing-library/preact";
import { beforeEach, describe, expect, it } from "vitest";
import { WingetConfigurator } from "../../src/components/configurator/WingetConfigurator";

describe("WingetConfigurator", () => {
  beforeEach(() => { localStorage.clear(); document.documentElement.dataset.theme = "light"; });

  it("selects Git and updates the generated command", () => {
    render(<WingetConfigurator />);
    fireEvent.click(screen.getAllByRole("button", { name: /Git/ })[0]);
    expect(screen.getAllByText(/winget install --id Git.Git/)[0]).toBeTruthy();
    expect(screen.getByRole("button", { name: /Open package, 1$/i })).toBeTruthy();
  });

  it("opens details without selecting the package", () => {
    render(<WingetConfigurator />);
    fireEvent.click(screen.getAllByRole("button", { name: "Details" })[0]);
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Open package, 0$/i })).toBeTruthy();
  });

  it("switches language and theme", () => {
    render(<WingetConfigurator />);
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "es" } });
    expect(screen.getByRole("heading", { name: "Construí tu comando de instalación." })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cambiar a tema oscuro" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
