import { createPortal } from "react-dom";

export default function PrintOnly({ children }) {
    return createPortal(<div className="print-portal">{children}</div>, document.body);
}