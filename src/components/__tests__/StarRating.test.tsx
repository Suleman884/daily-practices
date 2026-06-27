import { render, fireEvent, screen } from "@testing-library/react-native";

import { StarRating } from "../StarRating";
import type { Rating } from "@/types/practice";

describe("<StarRating />", () => {
  it("calls onChange with the tapped star value", () => {
    const onChange = jest.fn();
    render(<StarRating value={null} onChange={onChange} />);

    fireEvent.press(screen.getByTestId("star-4"));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it("lets the user change their selection", () => {
    const onChange = jest.fn();
    render(<StarRating value={3} onChange={onChange} />);

    fireEvent.press(screen.getByTestId("star-1"));
    fireEvent.press(screen.getByTestId("star-5"));

    expect(onChange).toHaveBeenNthCalledWith(1, 1);
    expect(onChange).toHaveBeenNthCalledWith(2, 5);
  });

  it("renders the correct number of filled stars for its value", () => {
    const value: Rating = 3;
    render(<StarRating value={value} onChange={jest.fn()} />);

    // Each star reflects filled/empty through accessibilityState.selected,
    // so we can assert the boundary precisely: 1..3 selected, 4..5 not.
    for (let n = 1; n <= 5; n++) {
      const star = screen.getByTestId(`star-${n}`);
      if (n <= value) {
        expect(star).toBeSelected();
      } else {
        expect(star).not.toBeSelected();
      }
    }
  });

  it("is non-interactive in read-only mode", () => {
    const onChange = jest.fn();
    // readOnly takes precedence even if a handler is passed.
    render(<StarRating value={4} onChange={onChange} readOnly />);

    // Read-only mode renders plain glyphs, not pressable buttons with testIDs.
    expect(screen.queryByTestId("star-1")).toBeNull();
    expect(screen.queryByTestId("star-4")).toBeNull();

    // It exposes its value to assistive tech as a single labelled group instead.
    expect(screen.getByLabelText("Rated 4 out of 5")).toBeTruthy();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("labels the read-only group as not rated when value is null", () => {
    render(<StarRating value={null} readOnly />);
    expect(screen.getByLabelText("Not rated")).toBeTruthy();
  });
});
