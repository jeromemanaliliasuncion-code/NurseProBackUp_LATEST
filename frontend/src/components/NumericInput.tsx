import React, { useEffect, useRef, useState } from "react";
import { TextInput, StyleProp, TextStyle } from "react-native";

// Numeric input that preserves intermediate typing states like "62." or "0.0".
// It keeps a local string and only commits the parsed number to the parent
// onChange. The local string also resyncs from the prop when the input is
// not focused.
interface Props {
  value: number;
  onChangeNumber: (n: number) => void;
  style?: StyleProp<TextStyle>;
  placeholder?: string;
  placeholderTextColor?: string;
  testID?: string;
  // If true, allow negative numbers
  allowNegative?: boolean;
  // If true, restrict to integers
  integer?: boolean;
  selectTextOnFocus?: boolean;
}

export function NumericInput({
  value,
  onChangeNumber,
  style,
  placeholder,
  placeholderTextColor,
  testID,
  allowNegative,
  integer,
  selectTextOnFocus,
}: Props) {
  const [text, setText] = useState<string>(formatInitial(value));
  const focused = useRef(false);

  useEffect(() => {
    if (!focused.current) {
      setText(formatInitial(value));
    }
  }, [value]);

  function sanitize(raw: string): string {
    let s = raw;
    // Replace comma with dot for locales using comma as decimal separator
    s = s.replace(/,/g, ".");
    // Strip disallowed characters
    const re = integer
      ? allowNegative ? /[^0-9-]/g : /[^0-9]/g
      : allowNegative ? /[^0-9.\-]/g : /[^0-9.]/g;
    s = s.replace(re, "");
    // Only one decimal point
    if (!integer) {
      const parts = s.split(".");
      if (parts.length > 2) s = parts[0] + "." + parts.slice(1).join("");
    }
    // Only one leading minus
    if (allowNegative) {
      const neg = s.startsWith("-");
      s = (neg ? "-" : "") + s.replace(/-/g, "");
    }
    return s;
  }

  function handleChange(raw: string) {
    const clean = sanitize(raw);
    setText(clean);
    // Commit numeric value (treat "", ".", "-" as 0)
    const parsed = parseFloat(clean);
    onChangeNumber(Number.isFinite(parsed) ? parsed : 0);
  }

  function handleBlur() {
    focused.current = false;
    // Normalize on blur: re-sync from canonical numeric value
    setText(formatInitial(value));
  }

  function handleFocus() {
    focused.current = true;
  }

  return (
    <TextInput
      value={text}
      onChangeText={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      keyboardType={integer ? "number-pad" : "decimal-pad"}
      inputMode={integer ? "numeric" : "decimal"}
      style={style}
      placeholder={placeholder}
      placeholderTextColor={placeholderTextColor}
      testID={testID}
      selectTextOnFocus={selectTextOnFocus}
    />
  );
}

function formatInitial(n: number): string {
  if (!Number.isFinite(n)) return "";
  // Avoid trailing zeros like 62.230000 — use simple toString
  return `${n}`;
}
