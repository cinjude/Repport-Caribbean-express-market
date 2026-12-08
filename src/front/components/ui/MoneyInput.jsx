// MoneyInput.jsx — a Bootstrap "input-group" with "$" in front.
// Only accepts money ("4609.40": digits, one dot, 2 decimals max).
// inputMode="decimal" opens the NUMBER keyboard on phones.
import { cleanMoneyTyping } from "../../utils/money";

export default function MoneyInput({ id, value, onChange, onBlur, invalid, disabled, large, placeholder = "0.00", autoFocus }) {
  return (
    <div className={`input-group ${large ? "input-group-lg" : ""}`}>
      <span className="input-group-text">$</span>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        className={`form-control ${large ? "fw-bold" : ""} ${invalid ? "is-invalid" : ""}`}
        value={value ?? ""}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={autoFocus}
        onChange={(e) => onChange(cleanMoneyTyping(e.target.value))}
        onBlur={onBlur}
      />
    </div>
  );
}
