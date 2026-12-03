from flask import Blueprint, jsonify

from decorators import current_user, role_required
from extensions import db
from models import (
    BILL_DENOMINATIONS, Advance, DayAction, Role, TransferBillCount,
    TransferDayEvent, User, money)
from utils.errors import ApiError
from utils.permissions import load_day, require_open
from utils.validation import get_json, get_or_404, optional_text, parse_int, parse_money, require_text

counts_bp = Blueprint("counts", __name__, url_prefix="/api")

AGENT_OR_MANAGER = (Role.TRANSFER_AGENT, Role.MANAGER)


@counts_bp.put("/transfer-days/<int:day_id>/bills")
@role_required(*AGENT_OR_MANAGER)
def update_bills(day_id):
    user = current_user()
    day = load_day(user, day_id)
    require_open(day)
    lines = get_json().get("bills")
    if not isinstance(lines, list) or not lines:
        raise ApiError(
            "bills must be a list like [{\"denomination\": 100, \"quantity\": 52}].", field="bills")

    by_denomination = {bill.denomination: bill for bill in day.bills}
    changed = False
    for line in lines:
        if not isinstance(line, dict):
            raise ApiError("Each bill line must be an object.", field="bills")

        denomination = parse_int(
            line.get("denomination"), "denomination", minimum=1, maximum=100)
        if denomination not in BILL_DENOMINATIONS:
            raise ApiError(
                f"${denomination} is not a bill we count.", field="bills")
        quantity = parse_int(line.get("quantity"), "quantity", maximum=100_000)

        bill = by_denomination.get(denomination)
        if bill is None:
            bill = TransferBillCount(denomination=denomination, quantity=0)
            day.bills.append(bill)
            by_denomination[denomination] = bill

        if bill.quantity != quantity:
            bill.quantity = quantity
            changed = True

    if changed:
        TransferDayEvent.record(day, user, DayAction.BILLS_EDITED)
    db.session.commit()
    return jsonify(day.serialize()), 200


@counts_bp.post("/transfer-days/<int:day_id>/advances")
@role_required(*AGENT_OR_MANAGER)
def add_advance(day_id):
    user = current_user()
    day = load_day(user, day_id)
    require_open(day)
    data = get_json()

    linked_user = None
    if data.get("user_id") is not None:
        linked_user = get_or_404(User, parse_int(
            data["user_id"], "user_id", minimum=1), "User")

    advance = Advance(
        day=day,
        person_name=require_text(data, "person_name", 100),
        amount=parse_money(data.get("amount"), "amount", allow_zero=False),
        note=optional_text(data, "note", 255),
        user=linked_user,
    )
    db.session.add(advance)
    TransferDayEvent.record(day, user, DayAction.ADVANCE_ADDED,
                            note=f"{advance.person_name} ${money(advance.amount)}")
    db.session.commit()
    return jsonify(advance.serialize()), 201


@counts_bp.delete("/advances/<int:advance_id>")
@role_required(*AGENT_OR_MANAGER)
def delete_advance(advance_id):
    user = current_user()
    advance = get_or_404(Advance, advance_id, "Advance")
    day = load_day(user, advance.day_id)
    require_open(day)

    day.advances.remove(advance)
    TransferDayEvent.record(day, user, DayAction.ADVANCE_REMOVED,
                            note=f"{advance.person_name} ${money(advance.amount)}")
    db.session.commit()
    return "", 204
