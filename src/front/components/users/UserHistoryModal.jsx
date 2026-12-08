// UserHistoryModal.jsx — the history of one account (created, role changes, PIN resets).
import Modal from "../ui/Modal";
import HistoryPanel from "../history/HistoryPanel";
import { getUserHistory } from "../../services/usersApi";

export default function UserHistoryModal({ user, onClose }) {
  return (
    <Modal show={Boolean(user)} title={`History — ${user?.name ?? ""}`} onClose={onClose} size="lg">
      {user && <HistoryPanel load={() => getUserHistory(user.id)} title="Account history" showNumbers={false} />}
    </Modal>
  );
}
