from flask import Blueprint, jsonify

from decorators import current_user, role_required
from models import DayStatus, RegisterReport, ReportStatus, Role, ShiftNote, TransferDay, money
from utils.dates import store_today

overview_bp = Blueprint("overview", __name__, url_prefix="/api/overview")


def register_summary(report):
    return {
        "id": report.id,
        "department": "sales_register",
        "date": report.report_date.isoformat(),
        "worked_by": report.cashier.name,
        "register_number": report.register_number,
        "status": report.status.value,
        "total_sales": money(report.total_sales),
        "card_total": money(report.card_total),
        "expected": money(report.cash_expected),
        "counted": money(report.cash_counted),
        "difference": money(report.difference),
        "is_balanced": report.is_balanced,
    }


def transfer_summary(day):
    return {
        "id": day.id,
        "department": "money_transfer",
        "date": day.business_date.isoformat(),
        "worked_by": day.agent.name,
        "status": day.status.value,
        "expected": money(day.expected_cash),
        "refunds": money(day.refunds_total),
        "counted": money(day.counted_cash),
        "difference": money(day.difference),
        "is_balanced": day.is_balanced,
    }


@overview_bp.get("")
@role_required(Role.MANAGER)
def overview():
    manager = current_user()
    today = store_today()

    today_reports = (
        RegisterReport.query.filter_by(report_date=today)
        .order_by(RegisterReport.register_number, RegisterReport.id)
        .all()
    )
    today_day = TransferDay.query.filter_by(business_date=today).first()

    waiting = (
        [register_summary(r) for r in RegisterReport.query.filter_by(
            status=ReportStatus.SUBMITTED)]
        + [transfer_summary(d)
           for d in TransferDay.query.filter_by(status=DayStatus.CLOSED)]
    )
    waiting.sort(key=lambda item: item["date"], reverse=True)

    return jsonify({
        "today": {
            "date": today.isoformat(),
            "register_reports": [register_summary(r) for r in today_reports],
            "transfer_day": transfer_summary(today_day) if today_day else None,
        },
        "waiting_for_review": waiting,
        "my_unread_notes": ShiftNote.query.filter_by(recipient_id=manager.id, read_at=None).count(),
        "sent_notes_unread": ShiftNote.query.filter_by(author_id=manager.id, read_at=None).count(),
    }), 200
