import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DataSourceId } from "@/features/prefill/constants";
import { getEnabledDataSources } from "@/features/prefill/dataSources/config";
import { JourneyBuilder } from "@/features/journeyBuilder/JourneyBuilder";
import { sampleBlueprint } from "@/test/fixtures/blueprintGraph";
import { renderWithDataSources } from "@/test/renderWithDataSources";

/** Opens Form D, then the picker for its email field. */
async function openPickerForFormDEmail() {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: /^Form D/ }));
  await user.click(screen.getByRole("button", { name: /^email/ }));
  const dialog = await screen.findByRole("dialog", {
    name: "Select data element to map",
  });
  return { user, dialog };
}

describe("JourneyBuilder", () => {
  it("lists the forms in dependency order", () => {
    renderWithDataSources(<JourneyBuilder blueprint={sampleBlueprint} />);

    const forms = within(screen.getByRole("navigation", { name: "Forms" }));
    const names = forms.getAllByRole("button").map((button) => button.textContent);
    expect(names).toEqual([
      "Form ANo dependencies",
      "Form BDepends on Form A",
      "Form CDepends on Form A",
      "Form DDepends on Form B",
      "Form EDepends on Form C",
      "Form FDepends on Form D, Form E",
    ]);
  });

  it("maps a field from a transitive dependency, shows it, then clears it", async () => {
    renderWithDataSources(<JourneyBuilder blueprint={sampleBlueprint} />);
    const { user, dialog } = await openPickerForFormDEmail();

    // Direct (Form B), transitive (Form A) and global data are all offered.
    const picker = within(dialog);
    expect(await picker.findByRole("list", { name: "Form B" })).toBeInTheDocument();
    expect(picker.getByRole("list", { name: "Action Properties" })).toBeInTheDocument();
    expect(picker.getByRole("button", { name: "Select" })).toBeDisabled();

    const formA = picker.getByRole("list", { name: "Form A" });
    await user.click(within(formA).getByRole("button", { name: "email" }));
    await user.click(picker.getByRole("button", { name: "Select" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Form A.email")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear prefill for email" }));
    expect(screen.queryByText("Form A.email")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^email/ })).toBeInTheDocument();
  });

  it("closes the picker on Escape without saving, returning focus to the field", async () => {
    renderWithDataSources(<JourneyBuilder blueprint={sampleBlueprint} />);
    const { user } = await openPickerForFormDEmail();
    expect(screen.getByRole("searchbox")).toHaveFocus();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^email/ })).toHaveFocus();
    expect(screen.getByText(/0 of 7 fields configured/)).toBeInTheDocument();
  });

  it("filters options with the search box", async () => {
    renderWithDataSources(<JourneyBuilder blueprint={sampleBlueprint} />);
    const { user, dialog } = await openPickerForFormDEmail();
    const picker = within(dialog);
    await picker.findByRole("list", { name: "Form A" });

    await user.type(picker.getByRole("searchbox"), "organization_n");

    expect(picker.getByRole("button", { name: "organization_name" })).toBeInTheDocument();
    expect(picker.queryByRole("list", { name: "Form A" })).not.toBeInTheDocument();
  });

  it("shows only the data sources that are configured", async () => {
    renderWithDataSources(
      <JourneyBuilder blueprint={sampleBlueprint} />,
      getEnabledDataSources([DataSourceId.GlobalData]),
    );
    const { dialog } = await openPickerForFormDEmail();
    const picker = within(dialog);

    expect(
      await picker.findByRole("list", { name: "Action Properties" }),
    ).toBeInTheDocument();
    expect(picker.queryByRole("list", { name: "Form A" })).not.toBeInTheDocument();
    expect(picker.queryByRole("list", { name: "Form B" })).not.toBeInTheDocument();
  });
});
