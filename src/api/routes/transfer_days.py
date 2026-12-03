from flask import Blueprint, jsonify, request
from sqlalchemy.exc import IntegrityError

from decorators import current_user, role_required
from extensions import db
from models import DayAction, DayStatus, Role, TransferDay, TransferDayEvent, utcnow
from utils.dates import store_today
from utils.errors import ApiError
from utils.permissions import load_day, require_open
from utils.validation import (
    get_json, optional_text, paginate, parse_date, parse_money, require_text)

transfer_days_bp = Blueprint(
    "transfer_days", __name__, url_prefix="/api/transfer-days")

AGENT_OR_MANAGER = (Role.TRANSFER_AGENT, Role.MANAGER)


@transfer_days_bp.get("")
@role_required(*AGENT_OR_MANAGER)
def list_days():
    user = current_user()
    query = TransferDay.query.order_by(TransferDay.business_date.desc())
    if not user.is_manager:
        query = query.filter_by(agent_id=user.id)
    if request.args.get("date"):
        query = query.filter_by(
            business_date=parse_date(request.args["date"], "date"))
    if request.args.get("from"):
        query = query.filter(TransferDay.business_date >=
                             parse_date(request.args["from"], "from"))
    if request.args.get("to"):
        query = query.filter(TransferDay.business_date <=
                             parse_date(request.args["to"], "to"))
    if request.args.get("status"):
        try:
            query = query.filter_by(status=DayStatus(request.args["status"]))
        except ValueError:
            raise ApiError(
                "status must be open, closed or reviewed.", field="status")
    return jsonify(paginate(query, lambda d: d.serialize())), 200


def _check_today_owner(user, day):
    """There is ONE transfer close per day. Another agent can't use it."""
    if not user.is_manager and day.agent_id != user.id:
        raise ApiError(f"Today's close was opened by {day.agent.name}.", 409)


@transfer_days_bp.post("/today")
@role_required(*AGENT_OR_MANAGER)
def open_today():
    user = current_user()
    today = store_today()
    day = TransferDay.query.filter_by(business_date=today).first()
    if day:
        _check_today_owner(user, day)
        return jsonify(day.serialize()), 200

    day = TransferDay.start(user, today)
    db.session.add(day)
    TransferDayEvent.record(day, user, DayAction.OPENED)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        day = TransferDay.query.filter_by(business_date=today).first()
        _check_today_owner(user, day)  # it may belong to another agent
        return jsonify(day.serialize()), 200
    return jsonify(day.serialize()), 201


@transfer_days_bp.get("/<int:day_id>")
@role_required(*AGENT_OR_MANAGER)
def get_day(day_id):
    return jsonify(load_day(current_user(), day_id).serialize()), 200


@transfer_days_bp.put("/<int:day_id>")
@role_required(*AGENT_OR_MANAGER)
def update_day(day_id):
    user = current_user()
    day = load_day(user, day_id)
    require_open(day)
    data = get_json()

    coins = parse_money(
        data["coins"], "coins") if "coins" in data else day.coins
    change_fund = parse_money(
        data["change_fund"], "change_fund") if "change_fund" in data else day.change_fund
    note = optional_text(data, "note", 2000) if "note" in data else day.note

    changed = (
        coins != day.coins
        or change_fund != day.change_fund
        or note != day.note
    )
    if changed:
        day.coins = coins
        day.change_fund = change_fund
        day.note = note
        TransferDayEvent.record(day, user, DayAction.EDITED)
        db.session.commit()
    return jsonify(day.serialize()), 200


@transfer_days_bp.post("/<int:day_id>/close")
@role_required(*AGENT_OR_MANAGER)
def close_day(day_id):
    user = current_user()
    day = load_day(user, day_id)
    require_open(day)
    if not day.is_balanced and not day.note:
        raise ApiError("The drawer is not balanced. Add a note explaining the difference before closing.",
                       field="note")
    day.status = DayStatus.CLOSED
    day.closed_at = utcnow()
    TransferDayEvent.record(day, user, DayAction.CLOSED)
    db.session.commit()
    return jsonify(day.serialize()), 200


@transfer_days_bp.post("/<int:day_id>/reopen")
@role_required(Role.MANAGER)
def reopen_day(day_id):
    manager = current_user()
    day = load_day(manager, day_id)
    if day.status != DayStatus.CLOSED:
        raise ApiError("Only a closed day can be reopened.", 409)
    reason = require_text(get_json(), "reason", 255)

    TransferDayEvent.record(day, manager, DayAction.REOPENED, note=reason)
    day.status = DayStatus.OPEN
    day.closed_at = None
    db.session.commit()
    return jsonify(day.serialize()), 200


@transfer_days_bp.post("/<int:day_id>/review")
@role_required(Role.MANAGER)
def review_day(day_id):
    manager = current_user()
    day = load_day(manager, day_id)
    if day.status != DayStatus.CLOSED:
        raise ApiError("Only a closed day can be reviewed.", 409)
    day.status = DayStatus.REVIEWED
    day.reviewed_at = utcnow()
    day.reviewed_by = manager
    TransferDayEvent.record(day, manager, DayAction.REVIEWED)
    db.session.commit()
    return jsonify(day.serialize()), 200


@transfer_days_bp.get("/<int:day_id>/history")
@role_required(Role.MANAGER)
def day_history(day_id):
    """Everything that happened to this day, oldest first."""
    day = load_day(current_user(), day_id)
    return jsonify({
        "day_id": day.id,
        "events": [e.serialize() for e in day.events],
    }), 200
